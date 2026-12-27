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
let at = -1, was = -1, sel = -1, also = [], want = null, several = false;      // at: its number; was: the one picked in the list above; sel: the selected bin; want: the square a new one should go to
const goesIn = d => d.type === 'bins' || !!d.low;
function which() {
  if (only()) return 0; const l = G.drawers(), p = UI.picked;
  if (p !== was) { was = p; if (p >= 0 && l[p] && goesIn(l[p])) { if (at !== p) sel = -1; at = p; } }
  if (!l[at] || !goesIn(l[at])) { at = l.findIndex(d => goesIn(d) && d.things.length); if (at < 0) at = l.map(goesIn).lastIndexOf(true); sel = -1; }
  return at;
}
const listOf = k => only() ? V('own_drawer_things') : k < 0 ? [] : (G.drawers()[k] || { things: [] }).things;
const room = k => { const L = only() ? null : G.drawers(), n = L ? Math.min(k, L.length - 1) : k; return T.drawer(V, n, L && L[n]); };      // (the top drawer may just have been taken out)
// the settings for other bins in drawer k. more: what else changes in that drawer
function settingsWith(k, list, more = {}) {
  if (only()) return { own_drawer_things: list };
  const l = G.drawers().slice(), d = { ...l[k], things: list, ...more }; if (!list.length && d.bottom === 'things' || !['gridfinity', 'things'].includes(d.bottom)) { d.bottom = 'gridfinity'; d.lane = ''; d.layout = []; }
  l[k] = d; return G.settingsFor(l);
}
const keep = (k, list, more, tag) => G.setMany(settingsWith(k, list, more), tag);
// what a bin is called: by its words, by the things it is for, or by its compartments
const name = q => {
  const s = T.setOf(q), e = Bins.SHELF.flatMap(g => g[1]).find(x => x[0] === q[0] && x[1] === s), W = (T.find(q[6], 'labels') || []).map(t => BinsDraw.said(t).trim()).filter(Boolean), n = (T.find(q[6], 'nx') || 1) * (T.find(q[6], 'ny') || 1); if (W.length === 1) return W[0];
  if (e && q[0] !== 'plain') return e[2]; if (W.length > 1) { const [a, z] = [W[0], W[W.length - 1]], head = t => /^\D*(?=\d)/.exec(t); return head(a) && head(z) && head(a)[0] === head(z)[0] ? `${a} to ${z}` : W.length === 2 ? `${a} and ${z}` : `${a}, ${W[1]} and ${W.length - 2} more`; }
  if (q[0] !== 'plain') return Bins.KINDS[q[0]].name; const thread = T.find(q[6], 'thread'); return thread ? `M${thread} screws` : n > 1 ? `${n} compartments` : 'Bin';
};
const the = q => (t => /^(Bin|\d+ compartments)$/.test(t) ? 'The bin' : t)(name(q));
// how many places for words a bin has, by its plan
const places = q => WORDY.includes(q[0]) && !T.find(q[6], 'thread') && !(q[0] === 'tools' && (T.find(q[6], 'items') || []).length) && !(q[0] === 'grooves' && (T.find(q[6], 'sizes') || []).length) ? new Set(T.look(q, null, 'raised').plan[3].map(t => t[7]).filter(x => x >= 0)).size : 0;
// the one word of a bin that has room for one: it is its name. -> { text, set(new) } or null
function word(k, i) {
  const q = listOf(k)[i]; if (!q || places(q) !== 1) return null; const now = (T.find(q[6], 'labels') || [])[0] || '';
  return { text: BinsDraw.said(now), set(v) { const l = listOf(k).slice(), s = /^[a-z]+\|/.exec(now), t = v && s ? s[0] + v : v; if (t === now) return; l[i] = T.bin([...q.slice(0, 6), [...q[6].filter(x => x[0] !== 'labels'), ...(t ? [['labels', [t]]] : [])], q[7]]); keep(k, l, {}, `word${k}.${i}`); } };
}
// several bins at once
const adding = () => several || !!api.adding && api.adding(), some = () => also.length > 1 && also.includes(sel) ? also : [];
// on a phone the bar with the tools comes up from below: the bin that was tapped stays in sight above it
function inSight(k, i) {
  const bar = $('binbar'), pane = $('panes'); if (getComputedStyle(bar).position !== 'sticky') return;
  requestAnimationFrame(() => { const g = $('binplan').querySelectorAll('.bn')[i]; if (!g || sel < 0) return; const r = g.getBoundingClientRect(), low = r.bottom + 8 - bar.getBoundingClientRect().top, up = r.top - 8 - pane.getBoundingClientRect().top; if (low > 0) pane.scrollBy({ top: Math.min(low, Math.max(0, up)), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
}
function pick(i, e) {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey) || adding()) { const s = new Set(some().length ? also : sel >= 0 ? [sel] : []); if (s.has(i) && s.size > 1) s.delete(i); else s.add(i); also = [...s].sort((a, b) => a - b); sel = s.has(i) ? i : also[0]; if (also.length < 2) also = []; }
  else { sel = i; also = []; } show();
}
// all of them the same way. null: something is there, or the drawer ends
function shift(l, is, x, y, dr) { const n = l.map((q, j) => is.includes(j) ? T.at(q, q[1] + x, q[2] + y) : q); return is.every(j => T.free(n[j], n, dr.W, dr.D)) ? n : null; }
const mm = v => `${Math.round(v)} mm`, squares = (w, d) => `${w} × ${d} squares`;

// ---------------------------------------------------------------- the drawer from above
const SVG = 'http://www.w3.org/2000/svg', view = $('binplan'); let drag = null, moving = false;      // moving: "Move" was pressed, the next tap on the plan says where to
const svgEl = (tag, a, p) => { const e = document.createElementNS(SVG, tag); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
function draw(k) {
  const dr = room(k), list = drag && drag.list || listOf(k), W = dr.W * GU, D = dr.D * GU, focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.bin : undefined, big = Math.max(W, D) / 260;
  view.textContent = '';
  const e = dr.edge || { left: 0, right: 0, front: 0, back: 0 }, x0 = -e.left, y0 = -D - e.back, WW = W + e.left + e.right, DD = D + e.front + e.back;
  const v = svgEl('svg', { class: 'bn-pic', viewBox: `${x0 - 5 * big} ${y0 - 4 * big} ${WW + 10 * big} ${DD + 24 * big}`, role: 'group', 'aria-label': moving ? 'The drawer from above. Tap the new place.' : 'The drawer from above. Tap a bin to select it.' }, view); if (moving) v.classList.add('moving');
  svgEl('rect', { class: 'floor', x: x0, y: y0, width: WW, height: DD, rx: 3 }, v); svgEl('rect', { class: 'front', x: x0 - 4 * big, y: e.front + 2 * big, width: WW + 8 * big, height: 15 * big, rx: 3 * big }, v);
  const f = svgEl('text', { class: 'ends', x: x0 + WW / 2, y: e.front + 9.8 * big, 'font-size': 10 * big }, v); f.textContent = 'Front';
  // the space beside the squares of a drawer that is there already, at its true size
  for (const [k, x, y, w, d] of [['left', x0, -D, e.left, D], ['right', W, -D, e.right, D], ['back', x0, y0, WW, e.back], ['front', x0, 0, WW, e.front]]) { if (e[k] < 0.5) continue; svgEl('rect', { class: 'edge', x, y, width: w, height: d }, v); if (e[k] < 12) continue; const up = w < d, t = svgEl('text', { class: 'mm', 'font-size': Math.min(e[k] * 0.5, 9 * big), transform: `translate(${x + w / 2} ${y + d / 2})${up ? ' rotate(-90)' : ''}` }, v); t.textContent = `${Math.round(e[k])} mm free`; }
  const full = new Set(); for (const q of list) for (let x = 0; x < q[3]; x++) for (let y = 0; y < q[4]; y++) full.add(`${q[1] + x},${q[2] + y}`);
  for (let y = 0; y < dr.D; y++) for (let x = 0; x < dr.W; x++) if (!full.has(`${x},${y}`)) {
    const g = svgEl('g', { class: 'free', transform: `translate(${x * GU} ${-(y + 1) * GU})` }, v); svgEl('rect', { x: 1.5, y: 1.5, width: GU - 3, height: GU - 3, rx: 4 }, g); svgEl('path', { d: 'M21 15v12M15 21h12' }, g);
    g.addEventListener('click', () => { if (moving) { goTo(k, x, y); return; } want = [x, y]; open(k, -1); });
  }
  list.forEach((q, i) => {
    const see = T.look(q, dr, style()), g = svgEl('g', { class: `bn${i === sel || some().includes(i) ? ' sel' : ''}${see.wrong.length ? ' bad' : ''}`, transform: `translate(${q[1] * GU} ${-q[2] * GU})`, tabindex: 0, role: 'button', 'aria-pressed': i === sel || some().includes(i), 'aria-label': `${name(q)}, ${squares(q[3], q[4])}${see.wrong.length ? '. Does not fit' : ''}` }, v);
    g.dataset.bin = i; g.innerHTML = BinsDraw.placed(q, see) + `<rect class="ring" x="1" y="${-q[4] * GU + 1}" width="${q[3] * GU - 2}" height="${q[4] * GU - 2}" rx="4"/>`;
    g.addEventListener('pointerdown', e => grab(e, v, k, i)); g.addEventListener('keydown', e => key(e, k, i)); g.addEventListener('dblclick', () => open(k, i));
    g.addEventListener('click', e => { if (moving) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(v.getScreenCTM().inverse()); goTo(k, Math.floor(p.x / GU), Math.floor(-p.y / GU)); return; } if (e.detail && by === 'mouse') return; if ((sel !== i || some().length || adding()) && !drag) { pick(i, e); inSight(k, i); } });      // (a mouse has picked it already: grab)
    if (i === sel && !moving) g.addEventListener('touchstart', e => { if (e.touches.length === 1 && e.cancelable) e.preventDefault(); }, { passive: false });      // (the finger moves the bin, not the page. The style touch-action is not enough inside a picture)
  });
  if (focus !== undefined) { const e = view.querySelector(`[data-bin="${sel >= 0 ? sel : focus}"]`); if (e) e.focus({ preventScroll: true }); }
}
let by = '';
// moving one: at once with a mouse; with a finger it is selected first, so that the page can still be scrolled from anywhere
function grab(e, v, k, i) {
  by = e.pointerType; if (moving || e.button || e.pointerType !== 'mouse' && i !== sel && !some().includes(i)) return; const many = some().includes(i) ? also : null;
  const m = v.getScreenCTM().inverse(), p0 = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), list = listOf(k), q = list[i], dr = room(k); let to = null, moved = false; e.preventDefault();
  const go = ev => { if (ev.pointerId !== e.pointerId) return; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m), x = Math.round(q[1] + (p.x - p0.x) / GU), y = Math.round(q[2] - (p.y - p0.y) / GU);
    if (Math.hypot(p.x - p0.x, p.y - p0.y) > 6) moved = true; if (!moved) return; const n = many ? shift(list, many, x - q[1], y - q[2], dr) : T.put(list, i, x, y, dr.W, dr.D); if (n && (!to || !same(n, to))) { to = n; if (!many) { sel = i; also = []; } drag = { list: n }; draw(k); } };
  const end = ev => { if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', go); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); drag = null; const ok = ev.type === 'pointerup';
    if (ok && to && !same(to, list)) keep(k, to); else if (ok && !moved && ev.pointerType === 'mouse') pick(i, ev); else show(); };
  addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end);
}
// the selected one to the square that was tapped: it covers that square, as near to its middle as the drawer allows
function goTo(k, x, y) {
  const l = listOf(k), q = l[sel], dr = room(k); moving = false; if (!q) { show(); return; }
  const at = (c, w, W) => Math.max(0, Math.min(W - w, c - Math.floor((w - 1) / 2))), n = T.put(l, sel, at(x, q[3], dr.W), at(y, q[4], dr.D), dr.W, dr.D);
  if (n && !same(n, l)) keep(k, n); else { if (!n) UI.tell('There is no room for it there.'); show(); }
}
// (the plan moves to another place on the page when a bin is selected: the keyboard stays with the bin)
const again = () => { const e = view.querySelector('.bn.sel'); if (e && document.activeElement !== e) e.focus({ preventScroll: true }); };
function key(e, k, i) {
  const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], list = listOf(k), dr = room(k);
  if (by) { e.preventDefault(); const many = some().includes(i) ? also : null; if (!many) { sel = i; also = []; } const n = many ? shift(list, many, ...by, dr) : T.put(list, i, list[i][1] + by[0], list[i][2] + by[1], dr.W, dr.D); if (n) { keep(k, n, {}, 'binkey'); again(); } }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (sel === i && !some().length && !e.shiftKey) open(k, i); else { pick(i, e); again(); } } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); if (!some().includes(i)) { sel = i; also = []; } remove(); }
}

// ---------------------------------------------------------------- what can be done with the selected one
const act = f => () => { const k = which(), l = listOf(k); if (l[sel]) f(k, l, room(k)); }; let moveTool;
const remove = act((k, l) => { if (some().length) { const s = also, n = s.length; sel = -1; also = []; several = false; keep(k, l.filter((_, j) => !s.includes(j))); UI.tell(`${n} bins are gone.`, true); return; } const n = the(l[sel]), i = sel; sel = -1; keep(k, l.filter((_, j) => j !== i)); UI.tell(`${n} is gone.`, true); });
let turnTool;
const TOOLS = [['Move', '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>', act(() => { moving = !moving; show(); })], ['Change', '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', act(k => open(k, sel))],
  ['Turn', '<path d="M5 5v5h5M5.500 15a7.500 7.500 0 1 0 .6-7.500L5 10"/>', act((k, l, dr) => {
    const t = T.turned(l[sel], dr.W, dr.D); if (!T.inside(t, dr.W, dr.D)) { UI.tell('There is no room to turn it.'); return; }
    const a = l.slice(); a[sel] = t; const n = T.put(a, sel, t[1], t[2], dr.W, dr.D); if (n) keep(k, n); else UI.tell('There is no room to turn it. Take something out first.'); })],
  ['Copy', '<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>', act((k, l, dr) => { if (some().length) { const n = l.slice(); for (const j of also) { const q = T.spot(l[j], n, dr.W, dr.D); if (!q) { UI.tell('There is no room for another set of them in this drawer.'); return; } n.push(q); } also = n.map((_, j) => j).slice(l.length); sel = also[0]; keep(k, n); return; } const q = T.spot(l[sel], l, dr.W, dr.D); if (!q) { UI.tell('There is no room for another one in this drawer.'); return; } sel = l.length; keep(k, [...l, q]); })],
  ['Remove', '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', () => remove()]];
for (const [t, d, f] of TOOLS) { const b = button('', '', f); b.innerHTML = icon(d) + `<span>${t}</span>`; $('bintools').append(b); if (t !== 'Move') b.addEventListener('click', () => { moving = false; }, true); if (t === 'Turn') turnTool = b; if (t === 'Move') moveTool = b; }
$('binadd').addEventListener('click', () => { want = null; open(which(), -1); });
// with a bin selected: as many more of it as there is room for. Without: plain ones
$('binfill').addEventListener('click', () => { const k = which(), l = listOf(k), dr = room(k); if (sel >= 0) { const n = l.slice(); for (let q; n.length < T.MANY && (q = T.spot(l[sel], n, dr.W, dr.D));) n.push(q); if (n.length === l.length) { UI.tell('No other one has room here.'); return; } keep(k, n); UI.tell(`${n.length - l.length} more ${n.length - l.length === 1 ? 'is' : 'are'} in the drawer.`, true); return; } const n = T.fill(l, dr.W, dr.D, only() ? T.fillHigh(dr) : dr.fixed ? 0 : dr.u); sel = -1; keep(k, n); UI.tell(`${n.length - l.length} plain ${n.length - l.length === 1 ? 'bin' : 'bins'} added.`, true); });
$('binclear').addEventListener('click', () => { sel = -1; keep(which(), []); UI.tell('The drawer is empty.', true); });

// what is wrong with a bin, in words, and the change that makes it right: [{ text, fix, go }]
function problems(k, i) {
  const l = listOf(k), q = l[i], dr = room(k), out = [];
  for (const w of T.look(q, dr, style()).wrong) {
    if (w.what !== 'high') { const n = grown(k, l, i); if (!out.some(x => x.size)) out.push({ size: true, text: `${name(q)}: not everything fits in ${squares(q[3], q[4])}.`, fix: n ? 'Make it bigger' : '', go: () => keep(k, n) }); if (!n) out[out.length - 1].text += ' There is no room to make it bigger.'; }
  }
  if (big(q, k)) { const two = twoParts(q, k); out.push({ text: `${name(q)}: too big for the ${bedName()}.`, fix: two ? 'Make it in two parts' : '', go: () => keep(k, [...l.filter((_, j) => j !== i), ...two]) }); }
  return out;
}
const bedName = () => Fit.BEDS[G.state.bed].name.replace('Bambu Lab ', ''), big = (q, k) => !room(k).fixed && !Fit.fits(Fit.BEDS[G.state.bed], [q[3] * GU, q[4] * GU]);      // (one that is part of a drawer is no bigger than the drawer)
// the lowest drawer that is high enough for it, or 0
function tooHigh(k, l) {
  const dr = room(k), H = l.map(q => [q, T.look(q, dr, style()).wrong.find(w => w.what === 'high')]).filter(x => x[1]); if (!H.length) return [];
  const u = Math.max(...H.map(x => higher(k, x[0]))), all = H.every(x => higher(k, x[0])), need = Math.max(...H.map(x => x[1].need)), names = H.map(x => name(x[0]));
  // round things that could lie down here instead
  let a = l; for (const [q] of H) { const c = a && T.standing(q, dr, style()); if (!c || !c.lie || !c.lie.fits || T.find(q[6], 'way') === 'lie') { a = null; break; } const o = q.slice(), s = c.lie.squares; o[6] = [...q[6].filter(x => x[0] !== 'way'), ['way', 'lie']]; [o[3], o[4]] = q[5] % 2 ? [s[1], s[0]] : s; const n = T.fitted(T.bin(o), dr, style()); a = place(a, a.indexOf(q), n, dr); if (!a) break; }
  const lay = a ? [{ text: `Lying down they fit.${H.some(([q]) => T.find(q[6], 'way') === 'stand') ? ' Bottles can leak that way.' : ''}`, fix: 'Lay them down', go: () => keep(k, a) }] : [];
  return [{ text: `${H.length > 2 ? `${H.length} bins are` : H.length === 2 && names[0] !== names[1] ? `${names[0]} and ${names[1]} are` : `${names[0]}:`} too high for this drawer: ${mm(need)} with the things in ${H.length > 1 ? 'them' : 'it'}, and there is room for ${mm(H[0][1].have)}.`, fix: all ? 'Make the drawer higher' : '', go: () => { const L2 = G.drawers().slice(); L2[k] = Drawers.resize(L2[k], heightOf(u)); G.setMany(G.settingsFor(L2)); } }, ...lay];
}
// how deep a cabinet this printer can make
const deepest = () => { for (let D = 8; D > V('grid_depth'); D--) if (G.fits(G.ifSet({ grid_depth: D }))) return D; return V('grid_depth'); };
// a long bin for knives as two that a smaller printer can print: one with the seats for the handles, one with the sheaths. null: not possible, or no help
function twoParts(q, k) {
  const b = T.own(q), P = q[6].filter(x => x[0] !== 'part'), c = q[0] === 'knives' && !(q[5] % 4) ? L.knife_cut(P, b.d) : []; if (!c.length) return null;
  const l = [[0, 1], c].map(([row, rows]) => T.bin(['knives', q[1], q[2] + row, b.w, rows, 0, [...P, ['part', [b.d, row]]], q[7]])); return l.every(x => x && !big(x, k) && !T.look(x, room(k), style()).wrong.some(w => w.what !== 'high')) ? l : null;
}
// the other half of one of the two, where it belongs: its place in the list, or -1
function otherHalf(l, i) { const p = q => T.find(q[6], 'part') || [], a = p(l[i]); return a.length ? l.findIndex((q, j) => j !== i && q[0] === 'knives' && !(q[5] % 4) && !(l[i][5] % 4) && p(q)[0] === a[0] && !p(q)[1] !== !a[1] && q[1] === l[i][1] && q[3] === l[i][3] && q[2] - p(q)[1] === l[i][2] - a[1]) : -1; }
const heightOf = u => Drawers.LOW[u - 2] || u;       // (2 and 3 units: low drawers)
// all drawers when drawer k has room for bins of u units, or null when there is no such drawer or it could not stay in its place
function withHeight(k, u) { if (u < 2 || u > 3 && u < G.lowest()) return null; const L2 = G.drawers().slice(); L2[k] = Drawers.resize(L2[k], heightOf(u)); return Drawers.order(L2).every((x, i) => x === i) ? L2 : null; }
function works(L) { const thin = Drawers.thin(L), get = G.ifSet({ ...G.settingsFor(L), ...(thin ? { covered_drawers: true } : {}) }), N = Drawers.NEEDS, w = V('grid_width');
  return !(thin && (V('grid_depth') < N.depth || w < N.width || w > N.most)) && !(L.some(d => d.low) && w < Drawers.LOW_WIDTH) && !G.tooLow(get) && G.fits(get); }
// the lowest drawer that everything in drawer k and the bin q (instead of bin i) fit in, or 0
function lower(k, q, i) { if (only() || !G.drawers()[k]) return 0; const d = G.drawers()[k], all = [...d.things.filter((_, j) => j !== i), q]; for (let u = 2; u < (d.u || d.low); u++) { const L2 = withHeight(k, u); if (!L2) continue; const dr = T.drawer(V, k, L2[k]); if (all.every(x => !T.look(x, dr, style()).wrong.some(w => w.what === 'high')) && works(L2)) return u; } return 0; }
function higher(k, q) { if (only() || !G.drawers()[k]) return 0; const d = G.drawers()[k]; for (let u = (d.u || d.low) + 1; u <= 20; u++) { const L2 = withHeight(k, u); if (L2 && !T.look(q, T.drawer(V, k, L2[k]), style()).wrong.some(w => w.what === 'high')) return works(L2) ? u : 0; } return 0; }
// the list with bin i as big as it has to be; the others make room. null: not possible
function grown(k, l, i) {
  const dr = room(k), m = T.least(l[i], dr, style()); if (!m) return null; const q = l[i].slice(); q[3] = Math.max(m[0], Math.min(q[3], dr.W)); q[4] = Math.max(m[1], Math.min(q[4], dr.D));
  return place(l, i, q, dr);
}
// q instead of bin i (or as a new one): where it is if the others can make room, else where there is any. null: no room
// None of the others is turned as long as there is another way: first they only move, then it goes to another place itself
function place(l, i, q, dr) {
  const a = l.slice(), n = i < 0 ? a.length : i; a[n] = q; let o = null; if (i >= 0 && q[3] <= dr.W && q[4] <= dr.D) { o = T.put(a, n, q[1], q[2], dr.W, dr.D); if (o && o.every((x, j) => j === n || x[5] === a[j][5])) return o; }
  const s = T.spot(q, l.filter((_, j) => j !== i), dr.W, dr.D, i < 0 ? want || undefined : [q[1], q[2]]); if (!s || o && s[5] !== q[5]) return o; a[n] = s; return a;
}
// While one bin is being changed, the others keep the places they had before: what made room for it goes back when it gets smaller again. was: the list before the first answer, now: the one that came of it
let calm = { k: -1, i: -1, was: null, now: null };
const before = (k, i) => calm.was && calm.k === k && calm.i === i && same(calm.now, listOf(k)) ? calm.was : listOf(k), moved = (l, i, q) => l[i] ? [q[0], l[i][1], l[i][2], ...q.slice(3)] : q;
const placeIt = (k, i, q, dr) => { const l = before(k, i), p = moved(l, i, q), n = place(l, i, p, dr); return n && n.map((x, j) => j !== i && same(x, listOf(k)[j]) ? listOf(k)[j] : x); };

// ---------------------------------------------------------------- the box on the page
const STYLES = [['raised', 'Raised'], ['engraved', 'Engraved'], ['color', '2nd color'], ['click', 'Labels'], ['none', 'None']];
const STYLE_NOTE = { raised: 'Raised a little, in the color of the bin. Hard to read in soft light: engraved is clearer.', engraved: 'Cut in 1 mm deep. In one color this is the easiest to read.', color: 'Flush, in a second color: the easiest to read of all.', click: 'Labels that click in, like the ones on the drawers. For plain bins, tools and knives; the other bins get engraved words.', none: 'No words.' };
// the note under the choice. fixed: these bins are part of a drawer
const styleNote = fixed => fixed && style() === 'click' ? 'Labels are for loose bins. On bins that are part of the drawer the words are engraved.' : STYLE_NOTE[style()];
// the colors of the words, if they have any: of all bins, and of the one in the window
function inks(id, fixed, one) {
  if (style() !== 'color') return []; const d = fixed && G.drawers()[E && one !== undefined ? E.k : which()], on = d ? d.type === 'thin' || d.made === 'one_piece' ? Paint.front(E && one !== undefined ? E.k : which()) : d.made === 'body_front' ? 'drawer_body' : 'drawer_floor' : '';
  const line = (t, c) => { const r = make('div', 'bb-ink'); r.append(make('span', '', t), Colors.button({ ...c, what: 'text', k: 'bins' })); return r; };
  return [line('On all bins', { id: id + 'all', scope: 'group', name: 'Words on all bins', on, then: one || show }), ...(one && !fixed ? [line('Only on this bin', { id: id + 'one', scope: 'bin', name: 'Words on this bin', get: () => E.P.ink, set: v => { if (v) E.P.ink = v; else delete E.P.ink; }, then: one })] : [])];
}
// the colors that single bins have for their words ('': like the others), of all bins with words
const ownInks = () => (only() ? [V('own_drawer_things')] : G.drawers().map(d => d.things)).flatMap((l, k) => (l || []).filter(q => T.find(q[6], 'text') || T.find(q[6], 'ink')).map(q => T.find(q[6], 'ink') || '')).concat(E && E.P.ink ? [E.P.ink] : []);
// the words on all bins get one color: also those of the bins that had their own
function sameInk() {
  if (E) delete E.P.ink; const has = l => l.some(q => T.find(q[6], 'ink')), off = l => has(l) ? l.map(q => { const o = q.slice(); o[6] = q[6].filter(x => x[0] !== 'ink'); return T.bin(o); }) : l;
  if (only()) { const l = V('own_drawer_things'); if (has(l)) G.setMany({ own_drawer_things: off(l) }); return has(l); }
  const L = G.drawers(), any = L.some(d => has(d.things)); if (any) G.setMany(G.settingsFor(L.map(d => ({ ...d, things: off(d.things) })))); return any;
}
const seg = (id, list, press) => { for (const [v, n] of list) { const b = button('', n, () => press(v)); b.dataset.v = v; $(id).append(b); } };
const mark = (id, v) => { for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.v === v)); };
seg('binstyle', STYLES, v => G.setMany({ bin_label_style: v })); seg('bbstyle', STYLES, v => { G.setMany({ bin_label_style: v }); update(); });
seg('binfixed', [['loose', 'Loose bins'], ['fixed', 'Part of the drawer']], v => { const k = which(), l = listOf(k); keep(k, l, { bottom: v === 'fixed' && l.length ? 'things' : 'gridfinity' }); });
const inner = p => p.replace('drawer_', 'drawer_inside_'), typed = p => { const v = V(inner(p)); return v && T.squaresIn(v) === V(p) ? v : 0; };      // what was measured, in mm, if the squares still go with it
for (const [id, t] of [['ownw', 'Width inside'], ['ownd', 'Depth inside'], ['ownh', 'Free height']]) UI.boxed($(id), t, 'mm', 1, () => 40);
for (const [id, p] of [['ownw', 'own_drawer_width'], ['ownd', 'own_drawer_depth']]) {
  const i = $(id); i.addEventListener('change', () => { const v = Math.round(Number(i.value) * 10) / 10; if (!(v >= GU)) { show(); return; } G.setMany({ [p]: T.squaresIn(v), [inner(p)]: v }); });
  i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); });
}
$('ownh').addEventListener('change', () => { const v = Math.round(Number($('ownh').value) * 10) / 10; G.setMany({ own_drawer_inside_height: v > 0 ? v : 0 }); }); $('ownspare').addEventListener('change', () => G.setMany({ own_drawer_spare: $('ownspare').value }));
// "Measure my drawer": its files are loaded when somebody asks for it. ?measure in the address opens it (the QR code for the phone)
async function measureIt() {
  const b = $('ownmeasure'); b.disabled = true; try { if (!window.MeasureDrawer?.open) { window.MeasureDrawer = { file: 'measure_photo.js', pieces: 'drawer_pieces.json' }; const add = (tag, o) => new Promise((ok, no) => { const e = Object.assign(document.createElement(tag), o, { onload: ok, onerror: no }); document.head.append(e); }); await Promise.all([add('link', { rel: 'stylesheet', href: 'measure.css' }), add('script', { src: 'measure_sheets.js' })]); await add('script', { src: 'measure_ui.js' }); } window.MeasureDrawer.open(); }
  catch (_) { $('ownnote').textContent = 'Couldn’t load the measuring. Check your connection and try again.'; } finally { b.disabled = false; }
}
$('ownmeasure').addEventListener('click', measureIt); if (/[?&]measure\b/.test(location.search)) setTimeout(measureIt, 0);
let filled = null;
// (Safari loses the place in the page while the plan is drawn anew: what one is about to tap must not move away)
function show() { const pane = $('panes'), y = pane.scrollTop; show1(); if (pane.scrollTop !== y) pane.scrollTop = y; }
function show1() {
  const on = only(), k = which(), none = !on && k < 0, box = $('binsbox'); document.body.classList.toggle('onlybins', on); $('binsnone').hidden = !none; $('binsin').hidden = none; if (none) return;
  const list = listOf(k), dr = room(k); if (sel >= list.length) sel = -1; also = some().filter(i => i < list.length); if (also.length < 2) also = []; if (sel < 0) moving = false;
  $('ownsize').hidden = !on;
  if (on) {
    for (const [id, p] of [['ownw', 'own_drawer_width'], ['ownd', 'own_drawer_depth']]) { if (document.activeElement !== $(id)) $(id).value = typed(p) || V(p) * GU; }
    // the plan comes first once there is something in it: the size is one line then
    const some = list.length > 0, h = V('own_drawer_inside_height'); if (some !== filled) { filled = some; $('ownbox').open = !(some && typed('own_drawer_width') && typed('own_drawer_depth')); }
    $('ownsum').textContent = `${typed('own_drawer_width') || V('own_drawer_width') * GU} × ${typed('own_drawer_depth') || V('own_drawer_depth') * GU} mm inside${h ? `, ${h} mm high` : ''}`;
    if (document.activeElement !== $('ownh')) $('ownh').value = V('own_drawer_inside_height') || ''; const e = dr.edge; $('ownspot').hidden = !(e && Math.max(e.left, e.right, e.front, e.back) >= 20); $('ownspare').value = V('own_drawer_spare');
    const over = ['own_drawer_width', 'own_drawer_depth'].some(p => typed(p) >= (T.MOST + 1) * GU); $('ownnote').textContent = `That is room for ${squares(dr.W, dr.D)} of 42 mm.${dr.room < 1e3 ? ` Bins up to ${Math.floor(dr.room / 7)} units (${Math.floor(dr.room / 7) * 7} mm) high fit.` : ''}${over ? ` ${T.MOST} squares is the most here. For a bigger drawer, do it in two halves.` : ''}`;
  }
  // which drawer
  const l = on ? [] : G.drawers(), can = l.map((d, i) => i).filter(i => goesIn(l[i])), chips = $('binwhich'); chips.hidden = can.length < 2;
  const key2 = JSON.stringify(can.map(i => [i, G.drawerName(i), l[i].things.length])); if (chips.dataset.key !== key2) { chips.dataset.key = key2; chips.replaceChildren(...can.slice().reverse().map(i => { const b = button('', G.drawerName(i), () => { at = i; sel = -1; show(); UI.watch(); }); b.dataset.v = i; if (l[i].things.length) b.append(make('small', '', String(l[i].things.length))); return b; })); }
  mark('binwhich', String(k));
  draw(k);
  const left = dr.W * dr.D - T.squares(list), other = !on && !['gridfinity', 'things'].includes(l[k].bottom);
  $('binsay').textContent = other ? 'This drawer has another bottom now. With a bin in it, it gets one with squares for bins.' : !list.length ? 'Tap an empty square to put something there.' : left ? `${left} of ${dr.W * dr.D} squares are free. Tap one to fill it.` : 'The drawer is full.';
  $('binfill').disabled = !left; $('binfill').textContent = sel >= 0 ? 'Fill with this one' : 'Fill the rest'; $('binfill').hidden = also.length > 1; $('binclear').hidden = !list.length; $('bintools').hidden = sel < 0;
  turnTool.hidden = sel >= 0 && !!T.find(list[sel][6], 'part') && !(list[sel][5] % 4);      // (two parts that belong together: one turned alone would no longer fit the other)
  moveTool.setAttribute('aria-pressed', String(moving)); const lots = some().length; if (sel < 0 || list.length < 2) several = false;
  for (const b of $('bintools').children) if (!/^(Copy|Remove)$/.test(b.textContent)) b.hidden = !!lots || b === turnTool && b.hidden; $('bintools').classList.toggle('two', !!lots);
  { const wideNow = window.Workspace && Workspace.wide, b = $('binseveral'); b.hidden = wideNow || sel < 0 || list.length < 2; b.textContent = several || lots ? 'Only one again' : 'Select several'; $('binhigh').hidden = wideNow || !lots; if (!$('binhigh').hidden) { highs = highs || heightRow($('binhigh')); highs(k, also); } oddBin(k, list); }
  $('binsel').textContent = sel < 0 ? '' : `${name(list[sel])}: ${squares(list[sel][3], list[sel][4])}, ${mm(T.look(list[sel], dr, style()).high)} high`; $('binhow').hidden = sel < 0; if (lots) $('binsel').textContent = `${lots} bins together`; $('binhow').textContent = lots ? 'Slide one of them: the others come along.' : several ? 'Now tap the other bins.' : moving ? 'Now tap the new place in the drawer.' : 'Slide it to a new place, or press Move.';
  const P = [...tooHigh(k, list), ...list.flatMap((_, i) => problems(k, i))]; $('binwrong').replaceChildren(...P.map(p => { const d = make('div', 'notice'); d.append(make('span', '', p.text)); if (p.fix) { const a = make('div', 'actions'); a.append(button('primary', p.fix, p.go)); d.append(a); } return d; }));
  $('binfixbox').hidden = on || !list.length || !!G.drawers()[k].low; mark('binfixed', dr.fixed ? 'fixed' : 'loose');
  $('binfixnote').textContent = dr.fixed ? 'Everything is one piece with the bottom of the drawer: nothing moves, and it saves height. Another set needs a new bottom.' : 'Take them out, move them, swap them. They fit every Gridfinity drawer.';
  mark('binstyle', style()); $('binstylenote').textContent = styleNote(dr.fixed); $('binink').replaceChildren(...inks('binink-', dr.fixed));
  warmUp(); $('binxp').hidden = !Experimental.is('bins'); if (api.seen) api.seen(k, sel);
}

$('binseveral').addEventListener('click', () => { several = !(several || some().length); if (!several) also = []; moving = false; show(); });
// one height for several bins: a row with the number, and a button. -> sync(k, is)
let highs = null;
function heightRow(el) {
  let at = [0, []]; const now = () => together(...at), s = make('div', 'stepper'), r = make('div', 'num'), t = make('span'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Height of these bins'); t.append(make('b', '', 'Height'), make('small', '', 'Steps of 7 mm')); r.append(t, s); const low = button('wide', 'As low as they can be', () => now()[2](0)); el.append(r, low);
  const set = UI.stepper(s, 'Height of these bins', d => { const [u, , go] = now(), l = listOf(at[0]), top = Math.max(...at[1].map(i => l[i][7] || 1)); go(Math.max(1, Math.min(30, (u || top) + (u ? d : 0)))); }, t => { const v = Math.round(Number(t.replace(',', '.').replace(/ *mm$/, '')) / (/mm$/.test(t) ? 7 : 1)); if (!(v >= 1 && v <= 30)) return 'Type a number of units, for example 4.'; now()[2](v); return ''; });
  return (k, is) => { at = [k, is]; const [u, high, , all] = now(); set(u === null ? 'Mixed' : String(u), high === null ? '' : `${Math.round(high)} mm`, u === 1 ? 'A bin has at least 1 unit.' : '', ''); low.setAttribute('aria-pressed', String(all)); };
}
// what this bin has and the others in the drawer do not (shared.js): the orange dot, with the way back and the same for all
function oddBin(k, list) {
  const el = $('binodd'), S = Shared.bins(list, style()), l = sel < 0 || some().length ? [] : Shared.only(S, sel), key = JSON.stringify([k, sel, l, list.map(q => [T.find(q[6], 'ink'), T.find(q[6], 'light')])]); el.hidden = !l.length; if (el.dataset.key === key) return; el.dataset.key = key;
  el.replaceChildren(...l.map(n => {
    const get = i => n === 'ink' ? T.find(list[i][6], 'ink') || '' : T.find(list[i][6], 'light') ? 1 : 0, v = get(sel), say = v => n === 'ink' ? v ? Filaments.get(v).name : 'The color of all bins' : Shared.word(n, v), b = button('only');
    const put = (v, is, text) => { keep(k, listOf(k).map((q, i) => { if (!is.includes(i)) return q; const o = q.slice(); o[6] = [...q[6].filter(x => x[0] !== n), ...(v ? [[n, v]] : [])]; return T.bin(o); })); UI.tell(text, true); };
    b.append(make('i', 'odd'), make('span', '', `Only this bin: ${n === 'ink' ? `words in ${say(v)}` : say(v).toLowerCase()}`)); b.setAttribute('aria-haspopup', 'menu');
    b.addEventListener('click', () => Workspace.menu([{ t: 'Same as the others', sub: say(S[n].value), icon: '<path d="M9 7H4V2M4.500 7a8.500 8.500 0 1 1-1 7"/>', f: () => put(S[n].value, [sel], `${the(list[sel])} is like the others again.`) }, { t: 'Give it to all bins here', sub: say(v), icon: '<path d="M4 4h16v4H4zM4 10h16v4H4zM4 16h16v4H4z"/>', f: () => put(v, S[n].ks, `All bins in this drawer: ${n === 'ink' ? `words in ${say(v)}` : say(v).toLowerCase()}.`) }], b)); return b;
  }));
}

// ---------------------------------------------------------------- the window: first the thing, then a few questions
let E = null;      // { k: drawer, i: the bin that is changed or -1, kind, P: its answers, w, d: squares set by hand or 0, u, turn }
const box = $('binbox'), P0 = kind => Object.fromEntries(L.defaults(kind)), val = k => k in E.P ? E.P[k] : L.get(E.kind, [], k);
function open(k, i, by = {}) {
  if (k < 0) return; atHome(); instead = by.instead ?? -1; quick = !!by.quick || document.body.classList.contains('ws'); const q = i < 0 ? null : listOf(k)[i];
  if (q) { const b = T.own(q); E = { k, i, kind: q[0], P: Object.fromEntries(q[6]), w: b.w, d: b.d, u: q[7], turn: q[5], hand: true }; const m = T.least(q, room(k), style()); if (m && same(m, [q[3], q[4]])) E.hand = false;
    // two halves are changed together, as the one bin they are
    const j = otherHalf(listOf(k), i); if (j >= 0) { const [d, row] = E.P.part, w = T.least([q[0], 0, 0, 1, 1, 0, q[6].filter(x => x[0] !== 'part'), q[7]], room(k), style()); delete E.P.part; Object.assign(E, { half: j, at: [q[1], q[2] - row], d, hand: !(w && same(w, [q[3], d])) }); } } else E = null;
  E ? questions() : shelf(k); first0 = JSON.stringify(E); if (!box.open) box.showModal();
}
// The workspace (workspace.js) has the questions of a bin beside the picture, in el, and every answer is kept at once. instead: the bin that another thing takes the place of; quick: what is tapped goes in at once
let beside = null, instead = -1, quick = false; const askHome = $('bbask').parentNode;
function atHome() { beside = null; if ($('bbask').parentNode !== askHome) { askHome.append($('bbask')); $('bbfoot').prepend($('bbroom')); $('bbfirst').before($('bbwhy')); } }
function ask1(k, i, el) {
  const q = listOf(k)[i]; if (!q) { atHome(); return; } const now = JSON.stringify([k, i, q, style(), G.state.bed, only() ? 0 : [G.drawers()[k].v, G.drawers()[k].bottom]]); if (beside && beside.now === now && $('bbask').parentNode === el) return;
  if (beside && beside.k === k && beside.i === i && beside.el === el && beside.busy) { beside.now = now; return; }
  atHome(); const b = T.own(q), j = otherHalf(listOf(k), i); E = { k, i, kind: q[0], P: Object.fromEntries(q[6]), w: b.w, d: b.d, u: q[7], turn: q[5], hand: true }; const m = T.least(q, room(k), style()); if (m && same(m, [q[3], q[4]])) E.hand = false;
  if (j >= 0) { const [d, row] = E.P.part, w = T.least([q[0], 0, 0, 1, 1, 0, q[6].filter(x => x[0] !== 'part'), q[7]], room(k), style()); delete E.P.part; Object.assign(E, { half: j, at: [q[1], q[2] - row], d, hand: !(w && same(w, [q[3], d])) }); }
  const open = $('bbmorebox').open; el.append($('bbask'), $('bbroom')); $('bbfirst').after($('bbwhy')); questions(); if (el.dataset.of === `${k}.${i}`) $('bbmorebox').open = open; el.dataset.of = `${k}.${i}`; beside = { k, i, el, now };
}
// Closing the window of a bin that is there keeps what was changed, like everywhere else; Undo is beside the message
let first0 = '';
function leave() {
  const i = E && !$('bbask').hidden ? E.i : -1; if (i < 0 || JSON.stringify(E) === first0) { box.close(); return; }
  const t = name(listOf(E.k)[i]), was = JSON.stringify(listOf(E.k)); put(); if (!box.open) { if (JSON.stringify(listOf(E.k)) !== was) UI.tell(`${/^(Bin|\d+ compartments)$/.test(t) ? 'The bin' : t} is changed.`, true); return; }
  box.close(); UI.tell(`There was no room for the change. ${/^(Bin|\d+ compartments)$/.test(t) ? 'The bin' : t} is as it was.`);
}
$('bbclose').addEventListener('click', leave); box.addEventListener('cancel', e => { e.preventDefault(); leave(); }); box.addEventListener('close', () => { want = null; show(); });
box.addEventListener('click', e => { if (e.target === box) leave(); });
const cards = new Map(); let rows = [], most = 99;      // rows: the groups of the shelf, [title, cards]; most: how many squares deep a bin for this drawer can be (lanes longer than that are not shown)
// the cards are drawn one by one while nothing else happens, so that the window opens at once
const making = (function* () {
  for (const [title, l] of Bins.SHELF) {
    const g = make('div', 'bb-cards'), h = make('h3', '', title); g.setAttribute('role', 'group'); g.setAttribute('aria-label', title); h.hidden = g.hidden = true; $('bblist').append(h, g); rows.push([h, g, false]);
    for (const [kind, set, t, more] of l) {
      const q = T.bin([kind, 0, 0, 1, 1, 0, Bins.pairs(Bins.KINDS[kind].sets[set]), 0]), m = kind === 'plain' && set === 'One big bin' ? [2, 2] : T.least(q); q[3] = m[0]; q[4] = m[1];
      const b = button('bb-card', '', () => { const c = cards.get(b); c.make(); const higher1 = quick && c.fit && c.fit.u; if (higher1) { raise(c.fit); return; } questions(); if (quick) put(); });
      const make1 = () => { E = { k: Number($('bbshelf').dataset.k), i: instead, kind, P: Object.fromEntries(q[6]), w: 0, d: 0, u: 0, turn: 0, hand: false, title: t }; first(m); }, say = make('small', 'fit');
      b.innerHTML = BinsDraw.card(q, T.look(q)); b.append(make('span', '', t), say); g.append(b); cards.set(b, { make: make1, say, h, set, name: t.toLowerCase(), group: `${set} ${title}`.toLowerCase(), nth: cards.size, deep: kind === 'lanes' ? m[1] : 0, find: `${t} ${set} ${more} ${title} ${Bins.KINDS[kind].name} ${Bins.KINDS[kind].for}`.toLowerCase() });
      yield 1;
    }
  }
})();
const calmly = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8, didTimeout: false }), 60));
let warmed = false; const warmUp = () => { if (warmed) return; warmed = true; setTimeout(() => { let go = null; const warm = t => { if (box.open) { calmly(warm, { timeout: 200 }); return; } go = go || filling(Math.max(0, which())); let done = false; do done = go.next().done; while (!done && t.timeRemaining() > 6); if (!done) calmly(warm, { timeout: 200 }); }; calmly(warm, { timeout: 200 }); }, 2500); };
// Draws the cards that are not there yet and says how each one goes into drawer k, one card at a time. Gives the number of a group when all of its cards are done
function* filling(k) {
  let n = 0; const fit = fitting(k);
  for (const [g, [, l]] of Bins.SHELF.entries()) { for (const _ of l) { while (cards.size <= n) making.next(); fit([...cards.values()][n++]); yield -1; } yield g; }
}
// The window opens with the first groups, the others come below them in the next pictures: a group shows when it is complete, so nothing moves under a finger
let turnOf = 0, full = false;
function fill(k) {
  const mine = ++turnOf, go = filling(k); full = false; for (const q of rows) q[2] = false;
  const step = most => { if (mine !== turnOf || !box.open || $('bbshelf').hidden) return; const t = performance.now(); let s, news = false; do { s = go.next(); if (!s.done && s.value >= 0) rows[s.value][2] = news = true; } while (!s.done && (performance.now() - t < most || !(rows[0] || [])[2])); full = s.done; if (news || full) look(); if (!full) requestAnimationFrame(() => setTimeout(() => step(24))); };
  step(50);
}
function shelf(k) {
  $('bbtitle').textContent = `What goes in ${only() ? 'your drawer' : (t => !t || [...t].length > 24 ? `drawer ${k + 1}` : t)(V('label_holder') && V('label_style') !== 'blank' ? G.labelWords()[k] : '')}?`; $('bbback').hidden = true; $('bbfoot').hidden = true; $('bbask').hidden = true; $('bbshelf').hidden = false; $('bbbody').scrollTop = 0; $('bbfind').value = ''; $('bbshelf').dataset.k = k; if (matchMedia('(hover:hover) and (pointer:fine)').matches) queueMicrotask(() => { if (box.open && !$('bbshelf').hidden) $('bbfind').focus({ preventScroll: true }); });
  most = only() ? 99 : deepest(); if (!box.open) box.showModal(); fill(k);
}
// how each one goes into drawer k, said on its card: it fits; the drawer gets higher for it; or no room. fit: { rank, u: the height the drawer needs, q }
function fitting(k) {
  const l = listOf(k), key = JSON.stringify([k, instead, l, only() ? [V('own_drawer_inside_height'), V('own_drawer_width'), V('own_drawer_depth')] : [G.settingsFor(G.drawers()), V('grid_width'), V('grid_depth')], G.state.bed, style()]);
  const dr = room(k), rest = l.filter((_, j) => j !== instead);
  return c => {
    if (c.of === key) return; c.of = key; const was = E; $('bbshelf').dataset.k = k; c.make(); const q = asBin(), look = T.look(q, dr, style()).wrong, on = T.goesOn([q[3], q[4]], dr) || T.goesOn([q[4], q[3]], dr), size = `${q[3]} × ${q[4]}`, is = (rank, t, u) => { c.fit = { rank, u, q }; c.say.textContent = `${size}, ${t}`; c.say.dataset.rank = rank; };
    if (!on || look.some(w => w.what !== 'high')) is(3, 'too big here'); else if (!T.spot(q, rest, dr.W, dr.D)) is(2, 'no room left'); else if (look.length) { const u = higher(k, q); if (u) is(1, 'drawer gets higher', u); else is(3, 'too high here'); } else is(0, 'fits');
    E = was;
  };
}
// into the drawer, which gets as high as this needs. One step for Undo
function raise({ q, u }) {
  const k = E.k, d = Drawers.resize(G.drawers()[k], heightOf(u)), dr = T.drawer(V, k, d), l = listOf(k), n = place(l, E.i, T.fitted(q, dr, style()), dr), { things, ...more } = d; if (!n) { questions(); put(); return; }
  sel = E.i < 0 ? n.length - 1 : E.i; finish(() => { G.setMany({ ...wide(), ...settingsWith(k, n, more) }); UI.tell(`The drawer is ${mm(Drawers.mm(d))} high now, so that it fits.`, true); });
}
// a plain bin is as high as a finger reaches in easily (Bins.easy), never higher than the drawer, until somebody sets its height; it has the size of its picture; everything else is as small as its things allow
function first(m) { if (E.kind !== 'plain') return; const dr = room(E.k); E.w = Math.min(m[0], dr.W); E.d = Math.min(m[1], dr.D); E.hand = true; E.u = 0; E.easy = !only() && !dr.fixed; easy(); }
function easy() { if (!E.easy) return; const dr = room(E.k); E.u = Math.min(dr.u, Bins.easy(E.P, ...sizeNow())); if (dr.room >= 7 * E.u + Bins.LIP) E.P.rise = 1; else delete E.P.rise; }
const CLOSES = ' Every drawer then closes the one below it.';
// a new thin drawer with these lanes, on top: what makes it, or null if the cabinet or the printer has no room for it
function thinDrawer(lane) {
  const l = G.drawers(), L2 = [...l, { ...Drawers.resize(l[Math.max(0, which())], Drawers.ONE), text: '', things: [], layout: [], bottom: lane, lane }];
  return L2.length <= Drawers.MOST && G.fits(G.ifSet({ ...G.settingsFor(L2), covered_drawers: true })) ? () => { UI.redo(L2, [...l.map((_, j) => j), undefined], l.length); box.close(); } : null;
}
// what a thin drawer is better for than any bin: [words, lane, thickness, what a usual one is, long]
const THINS = [[/pencil/, 'pencils', 7.6, 'New pencils are 175 to 190 mm long', 190], [/crayon/, 'thin_markers', 8.1, '', 93], [/^(pens?|ball ?points?|fineliners?)$/, 'pens', 11.5, '', 150], [/marker|felt/, 'markers', 18, '', 142]];
// what is called so comes before what only goes in there too. "M3x16" finds M3
function look() {
  const w = $('bbfind').value.toLowerCase().replace(/\b(m\d+(?:\.\d)?)\s*[x×]\s*\d+/g, '$1').split(/\s+/).filter(Boolean); let n = 0; for (const [b, c] of cards) { b.hidden = c.deep > most || !w.every(x => c.find.includes(x.length > 3 ? x.replace(/e?s$/, '') : x)); if (!b.hidden) n++; c.best = !w.length ? 0 : Math.min(...w.map(x => { const y = x.length > 3 ? x.replace(/e?s$/, '') : x, t = c.name.split(/[^a-z0-9.]+/); return t.some(o => o === x || o.replace(/e?s$/, '') === y) ? 0 : c.name.includes(y) || c.group.includes(y) ? 1 : 2; })); }
  const by = (a, b) => cards.get(a).best - cards.get(b).best || (cards.get(a).fit || {}).rank - (cards.get(b).fit || {}).rank || cards.get(a).nth - cards.get(b).nth; for (const q of rows) q[1].append(...[...q[1].children].sort(by)); $('bblist').append(...rows.map((q, i) => [w.length ? Math.min(2, ...[...q[1].children].filter(b => !b.hidden).map(b => cards.get(b).best)) : 0, i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).flatMap(x => x[2].slice(0, 2)));
  for (const [h, g, ready] of rows) { g.hidden = !ready; h.hidden = !ready || [...g.children].every(b => b.hidden); }
  // a drawer of their own may be better than any bin
  const said = $('bbfind').value.trim().toLowerCase(), x = THINS.find(q => q[0].test(said)), deep = V('grid_depth') * GU - 8, t = x && !only() && Drawers.instead({ d: x[2], length: Math.min(x[4], deep), count: 1, squares: 99 }, V), go = t && thinDrawer(t.lane);
  const long = go && x[3] ? ` ${x[3]}: ${deep >= x[4] ? 'they fit' : `this one takes ${Math.floor(deep)}, a cabinet ${Math.ceil((x[4] + 8) / GU)} deep takes them all`}.` : '';
  $('bbthin').replaceChildren(...(go ? [notice([`A thin drawer suits them best: ${mm(t.h)} high, ${t.holds} side by side, all of them seen.${long}${t.covers ? CLOSES : ''}`, 'Make that drawer', go, true])] : []));
  $('bbnone').hidden = n > 0 || !!go || !full; }
$('bbfind').addEventListener('input', look);
for (const [id, set] of [['bbempty', 'One big bin'], ['bbown', 'One thing']]) $(id).addEventListener('click', () => { const find = () => [...cards].find(([, c]) => c.set === set); while (!find()) making.next(); find()[0].click(); });
$('bbback').addEventListener('click', () => { shelf(E ? E.k : which()); $('bbfind').focus({ preventScroll: true }); });

// a number that can be typed or changed with the two buttons
let nid = 0;
function number(label, unit, get, set, a, b, step = 1) {
  const r = make('div', 'bb-num'), id = 'bbn' + ++nid, t = make('label', '', label), i = make('input'); t.htmlFor = id; i.id = id; i.type = 'number'; i.inputMode = 'decimal'; i.min = a; i.max = b; i.step = step; i.value = get();
  const go = v => { v = Math.round(Math.max(a, Math.min(b, v)) * 1000) / 1000; set(v); i.value = get(); update(); }, small = make('small', 'unit'), says = () => { const t = typeof unit === 'function' ? unit() : unit; if (small.textContent !== t) small.textContent = t; };
  const less = button('', '−'), more = button('', '+'), face = make('span', 'face'); UI.holding(less, () => go(Math.ceil((get() - step) / step - 1e-6) * step)); UI.holding(more, () => go(Math.floor((get() + step) / step + 1e-6) * step)); less.setAttribute('aria-label', `${label} less`); more.setAttribute('aria-label', `${label} more`);
  i.addEventListener('change', () => { const v = Number(String(i.value).replace(',', '.')); if (i.value === '' || !Number.isFinite(v)) i.value = get(); else go(v); }); i.addEventListener('focus', () => i.select()); i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); });
  const s = make('span', 'stepper typed bb-step'); face.append(i, small); s.append(less, face, more); says(); r.append(t, s); r.sync = () => { if (document.activeElement !== i) i.value = get(); says(); }; return r;
}
function choice(label, options, get, set) { const r = make('div', 'bb-choice'), s = make('div', 'seg'); r.append(make('b', '', label)); s.setAttribute('role', 'group'); s.setAttribute('aria-label', label); const paint = () => { for (const b of s.children) b.setAttribute('aria-pressed', String(b.dataset.v === String(get()))); };
  for (const [v, n] of options) { const b = button('', n, () => { set(v); paint(); update(); }); b.dataset.v = v; s.append(b); } paint(); r.append(s); r.sync = paint; return r; }
function tick(label, note, get, set) { const r = make('label', 'bool'), i = make('input'), s = make('span'); i.type = 'checkbox'; i.checked = !!get(); s.append(make('span', 't', label), make('span', 'note', note)); s.lastChild.style.display = 'block'; r.append(i, s); i.addEventListener('change', () => { set(i.checked); update(); }); return r; }
function words(label, get, set, hint = '') { const r = make('div', 'bb-word'), i = make('input'), t = make('label', '', label); i.id = 'bbn' + ++nid; t.htmlFor = i.id; i.type = 'text'; i.maxLength = 40; i.autocomplete = 'off'; i.value = get(); i.placeholder = hint; i.enterKeyHint = 'done'; i.addEventListener('input', () => { set(Design.printable(i.value)); update(true); }); i.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const l = [...r.parentNode.querySelectorAll('.bb-word input')].filter(x => x.offsetParent), n = l[l.indexOf(i) + 1]; if (n) { n.focus(); n.select(); } else i.blur(); }); r.append(t, i); return r; }

const HAS = { count: () => E.kind !== 'grooves' || !val('sizes').length, high: () => E.kind !== 'tools' || val('way') !== 'round' && !val('items').length, shaft: () => val('way') === 'round', outline: () => !val('light') && val('way') !== 'edge' };
// knives: every one with its own sizes, or some that are alike
for (const k of ['count', 'length', 'shortest', 'blade', 'handle']) { const f = HAS[k]; HAS[k] = () => (!f || f()) && !(['knives', 'tools'].includes(E.kind) && val('items').length); }
HAS.thread = () => false; HAS.nx = HAS.ny = () => E.kind !== 'plain' || !E.P.thread; HAS.sample = () => E.kind !== 'plain' ? E.kind !== 'parts' || E.P.sample > 0 : E.P.thread > 0 || (E.P.labels || []).some(t => /^M\d/.test(t));
for (const k of ['d', 'length']) { const f = HAS[k]; HAS[k] = () => (!f || f()) && (E.kind !== 'grooves' || !val('sizes').length); }
HAS.arm = () => E.kind !== 'hexkeys' || val('sizes').some(x => !(Array.isArray(x) && x.length > 3));
const knifeLane = () => val('items').some(q => /^knife\|/.test(q[0])), oldHandle = HAS.handle; HAS.handle = () => E.kind === 'lanes' ? knifeLane() : oldHandle();
// for a table: how many people, and how long the knives are. Only where there is cutlery
HAS.people = HAS.longest = () => E.kind !== 'lanes' || val('items').some(q => /^(fork|knife|spoon)\|/.test(q[0]));
const shown = q => !(q[0] in HAS) || HAS[q[0]]();
// hex keys: in inches they are asked in inches (the same lengths: what a key of 4.76 mm has), Torx keys by their T
const keyNames = () => ['hexkeys', 'sizes'].includes(E.kind) ? val('sizes').map(x => String(Array.isArray(x) ? x[0] : E.kind === 'sizes' ? BinsLayout.size_name(x) : x)) : [], inches = () => keyNames().some(t => /\d\/\d/.test(t)), torx = () => keyNames().some(t => /^T\d+$/i.test(t));
const INCH_ARM = ['arm', 'How long is your 3/16 inch key?', '', { 0: 'Up to 3 1/4 inch', 1: 'Up to 4 1/2 inch', 2: 'Up to 6 1/4 inch' }], TORX = { 5: 1.4, 6: 1.7, 7: 2, 8: 2.3, 9: 2.5, 10: 2.8, 15: 3.3, 20: 3.9, 25: 4.5, 27: 5.1, 30: 5.6, 40: 6.7, 45: 7.9, 50: 8.9, 55: 11.3 };
// "3/16", "T25" or "5" as a size, or null. A Torx key gets lengths between those of its neighbors
function keyOf(t, l) {
  let m = /^(?:(\d+)[ -]+)?(\d+)\/(\d+)"?$/.exec(t); if (m) { const v = Math.round((Number(m[1] || 0) + m[2] / m[3]) * 2540) / 100; return v >= 0.5 && v <= 20 ? [t.replace('"', ''), v] : null; }
  m = /^t[x ]?(\d+)$/i.exec(t); if (!m) return Number(t.replace(',', '.')); const v = TORX[m[1]], own = l.filter(x => Array.isArray(x) && x.length > 3).sort((a, b) => a[1] - b[1]); if (!v) return null; if (own.length < 2) return ['T' + m[1], v];
  const k = Math.max(1, Math.min(own.length - 1, own.findIndex(x => x[1] >= v) < 0 ? 99 : own.findIndex(x => x[1] >= v))), a = own[k - 1], b = own[k], f = (v - a[1]) / (b[1] - a[1] || 1); return ['T' + m[1], v, ...[2, 3].map(j => Math.round(Math.max(j < 3 ? 25 : 12, a[j] + f * (b[j] - a[j]))))];
}
function ask(q) {
  if (E.kind === 'hexkeys' && q[0] === 'arm' && inches()) q = INCH_ARM;
  const [k, label, unit, a, b, step] = q; let r;
  if (typeof a === 'object') { const nums = Object.keys(a).every(x => x !== '' && !isNaN(x)); r = choice(label, picks(k, a), () => val(k), v => { const was = val(k); E.P[k] = nums ? Number(v) : v; if (E.kind === 'tools' && k === 'way' && (was === 'round') !== (v === 'round')) otherTools(v); }); }
  else if (a === 0 && b === 1 && step === 1) r = tick(label, '', () => val(k), v => { E.P[k] = v ? 1 : 0; });
  else r = number(label, unit, () => val(k), v => { E.P[k] = v; if (k === 'length' && E.P.shortest > v) E.P.shortest = v; if (k === 'shortest' && val('length') < v) E.P.length = v; if (k === 'curve') return; }, a, b, step);
  r.need = () => shown(q); return r;
}
// what can be picked: pliers on edge slide and need a high drawer, so they are only offered where a design has them already
const picks = (k, a) => Object.entries(a).filter(([v]) => v !== 'edge' || E.kind !== 'tools' || val(k) === 'edge');
// lists: the lanes, the sizes, the shapes
function lanes() {
  const r = make('div', 'bb-lanes'), now = () => BinsLayout.items(Object.entries(E.P)), own = () => { E.P.items = now(); if (E.kind === 'lanes') { E.P.people = 0; E.P.longest = 0; E.P.handle = 0; } }, pairs = E.kind === 'scissors', one = pairs ? 'place' : 'lane';      // own: the lanes get their own numbers, no longer those for so many people
  const row = (it, n) => { const c = make('div', 'bb-lane'), h = make('div', 'bb-head'), i = make('input'); i.type = 'text'; i.maxLength = 30; i.value = BinsDraw.said(it[0]); i.setAttribute('aria-label', `What is in ${one} ${n + 1}?`); i.placeholder = 'Name';
    i.addEventListener('input', () => { const s = /^[a-z]+\|/.exec(it[0]); put(n, 0, (s && i.value ? s[0] : '') + Design.printable(i.value)); update(true); }); const x = button('', '×', () => { own(); E.P.items = val('items').filter((_, j) => j !== n); fill(); update(); }); x.setAttribute('aria-label', `Remove ${one} ${n + 1}`); x.disabled = val('items').length < 2; h.append(i, x); c.append(h);
    const ms = make('details', 'bb-ms'); ms.open = !!opened[n]; ms.addEventListener('toggle', () => { opened[n] = ms.open; }); ms.append(make('summary', '', 'Measure them'));
    [['How many', '', 1, 30], ['Length', 'mm', 20, 320], [pairs ? 'Width of the rings' : 'Width', 'mm', 6, 200], ['Height of one', 'mm', 1, 100], ...(pairs ? [] : [['Each one more adds', 'mm', 0, 60]])].forEach(([t, u, a, b], j) => { const e = number(t, u, () => now()[n][j + 1], v => { own(); put(n, j + 1, v); }, a, b); nums.push(e); (j ? ms : c).append(e); }); c.append(ms); return c; }, opened = {}; let nums = [];
  const put = (n, j, v) => { E.P.items = val('items').map((x, m) => m === n ? x.map((o, p) => p === j ? v : o) : x); }, fill = () => { nums = []; r.replaceChildren(...val('items').map(row), add); };
  const add = button('wide', `+ Add a ${pairs ? 'pair' : 'lane'}`, () => { if (val('items').length >= 12) return; own(); opened[val('items').length] = true; E.P.items = [...val('items'), pairs ? ['', 1, 180, 70, 13, 0] : ['', 4, 150, 30, 15, 5]]; fill(); update(); }); fill(); r.sync = () => nums.forEach(e => e.sync()); return r;
}
// usual knives, from makers' tables: [name, whole length, length and height of the blade, thickness of the handle]
const TOOLS_ROUND = [['PH2', 207, 36, 0], ['PH1', 181, 30, 0], ['Slot 6.5', 257, 36, 0], ['Slot 4', 201, 30, 0], ['Slot 2.5', 169, 23, 0], ['Small', 150, 18, 0]], TOOLS_FLAT = [['Flat', 180, 22, 53], ['Long', 200, 19, 56], ['Cutters', 160, 28, 54], ['Pump', 180, 18, 55]];
const KNIVES = [['Chef', 344, 200, 59, 21], ['Small chef', 290, 160, 45, 21], ['Santoku', 300, 170, 48, 21], ['Bread', 341, 210, 33, 20], ['Carving', 320, 200, 35, 20], ['Utility', 220, 110, 24, 13], ['Paring', 189, 80, 20, 12]];
// screwdrivers instead of pliers, or the other way round: the usual ones of the other sort; going back brings the first list back
function otherTools(way) { if (!val('items').length) return; const kept = E.kept; E.kept = val('items'); E.P.items = kept || (way === 'round' ? TOOLS_ROUND.slice(0, 5) : TOOLS_FLAT).map(q => q.slice()); questions(); }
// a list in which everything has its own sizes: knives, screwdrivers, pliers
function sized() {
  const K = E.kind === 'knives', round = () => val('way') === 'round', thing = () => K ? 'knife' : 'tool';
  const r = make('div', 'bb-lanes'), opened = {}, all = () => val('items'), put = (n, j, v) => { E.P.items = all().map((x, m) => m === n ? x.map((o, p) => p === j ? v : o) : x); };
  const turn = () => { fill(); for (const q of live) if (q.need) q.hidden = !q.need(); update(); }, more = q => { if (all().length >= 12) return; E.P.items = [...all(), q.slice()]; turn(); };
  const row = (it, n) => { const c = make('div', 'bb-lane'), h = make('div', 'bb-head'), i = make('input'); i.type = 'text'; i.maxLength = 30; i.value = it[0]; i.placeholder = 'Name'; i.setAttribute('aria-label', `Name of ${thing()} ${n + 1}`); i.addEventListener('input', () => { put(n, 0, Design.printable(i.value)); update(true); });
    const x = button('', '×', () => { E.P.items = all().filter((_, j) => j !== n); turn(); }); x.setAttribute('aria-label', `Remove ${thing()} ${n + 1}`); x.disabled = all().length < 2; h.append(i, x); c.append(h, number('Whole length', 'mm', () => all()[n][1], v => put(n, 1, v), K ? 100 : 60, 420));
    const ms = make('details', 'bb-ms'); ms.open = !!opened[n]; ms.addEventListener('toggle', () => { opened[n] = ms.open; }); ms.append(make('summary', '', 'Measure it')); (K ? [['Blade, how long', 40, 320], ['Blade, how high', 10, 90], ['Handle, how thick', 8, 40]] : round() ? [['Handle: how thick', 6, 60], ['Handle: how long. 0: usual', 0, 200]] : [['Handles: how thick', 6, 60], ['How wide, closed', 20, 120]]).forEach(([t, a, b], j) => (K || round() && j ? ms : c).append(number(t, 'mm', () => all()[n][j + 2], v => put(n, j + 2, v), a, b))); if (K || round()) c.append(ms); return c; };
  // what to measure: a knife from the side, its edge below
  const how = () => { const d = make('div', 'bb-how'); d.innerHTML = '<svg viewBox="0 0 300 104" role="img" aria-label="A knife from the side, edge down. Whole length: from the end of the handle to the point. Blade, how long: from the heel to the point. Blade, how high: at its highest place."><path class="h" d="M14 34q0-8 8-8h88v22q-30 6-50 2t-38 2q-8 0-8-8z"/><path class="b" d="M110 26h110q40 2 62 26-34 22-80 22h-76v-26h-16z"/><path class="m" d="M14 12h268M14 7v10M282 7v10M126 88h156M126 83v10M282 83v10M140 30v40M136 30h8M136 70h8"/><text x="148" y="9" text-anchor="middle">whole length</text><text x="204" y="102" text-anchor="middle">blade, how long</text><text x="150" y="54">blade, how high</text></svg>'; d.append(make('p', 'note', 'Measure your own knives: makers differ by a centimeter and more. In doubt, type a little more. If a handle later does not go all the way down, that knife is longer than what you typed.')); return d; };
  const alike = s => s.append(button('', `Every ${thing()} its own size`, () => { E.P.items = (K ? L.knives : L.tools)(Object.entries(E.P)).map((q, i) => [(val('labels') || [])[i] || '', ...q.slice(1).map(v => Math.round(v))]); turn(); }));
  const adds = () => { const s = make('div', 'actions'); if (all().length) s.append(...(K ? KNIVES : round() ? TOOLS_ROUND : TOOLS_FLAT).map(q => button('', '+ ' + q[0], () => more(q)))); else alike(s); return s; };
  let cards = false;
  // screwdrivers and pliers: all of them in one line, and the sizes of each one only for those who want them
  const line = () => { const w = make('div', 'bb-word bb-line'), i = make('textarea'), t = make('label', '', 'Which ones, and how long is each?'), told = make('ul', 'bb-told'), J = JSON.stringify; let was = all(); i.id = 'bbn' + ++nid; t.htmlFor = i.id; i.rows = 3; i.value = E.typed && E.typed[1] === J(all()) ? E.typed[0] : Bins.toolLine(all()); i.autocomplete = 'off'; i.spellcheck = false; told.setAttribute('aria-label', 'This is what I understood');
    const say = () => told.replaceChildren(...Bins.toolTexts(Design.printable(i.value)).map((q, n) => { const x = Bins.readTool(q, val('way'), was), now = all()[n]; if (now) x.item = now; return make('li', '', Bins.saidTool(x, val('way'))); }));
    const read = quiet => { const l = Bins.typedTools(Design.printable(i.value.replace(/\n/g, '; ')), val('way'), was); if (!l.length) return; E.P.items = l; E.typed = [i.value, J(l)]; say(); update(quiet); }; i.addEventListener('focus', () => { was = all(); }); i.addEventListener('input', () => read(true)); i.addEventListener('change', () => { read(); if (all().length) fill(); }); say();
    w.append(t, i, make('span', 'note', round() ? 'Type what is printed on each, with commas between: 6.5 x 150 or PH2 x 100 or 1/4 x 4. The number after the x is the blade. Or type the name and the whole length: PH2 207. A number alone is a slotted one; for others type Hex 4 or Torx 20.' : 'Name, then the whole length in mm, with commas between. Inches work too: Cobra 10 in. Without a length it gets the usual one.'), make('b', 'bb-toldhead', 'This is what I understood'), told, make('span', 'note', round() ? 'Is one wrong? Measure it from end to end and type that length behind its name.' : 'Is one wrong? Measure it and change it in “Sizes of each one”.')); return w; };
  const each = () => { const d = make('details', 'bb-ms'); d.open = cards; d.addEventListener('toggle', () => { cards = d.open; }); d.append(make('summary', '', 'Sizes of each one'), ...all().map(row)); return d; };
  const fill = () => { const s = adds(); if (K || !all().length) { r.replaceChildren(...(K && all().length ? [how()] : []), ...all().map(row), s); return; }
    s.append(button('', 'All about the same size', () => { const l = all(), far = j => l.map(q => q[j]); Object.assign(E.P, { count: l.length, handle: Math.max(...far(2)), length: Math.max(...far(1)), shortest: Math.min(...far(1)), items: [] }); if (!round()) E.P.high = Math.max(...far(3)); E.P.labels = far(0); turn(); }));
    r.replaceChildren(line(), s, each()); };
  fill(); return r;
}
// screws of one thread: which, and the lengths. The places, the nuts and washers behind them, the squares and the height follow
function thread() { const q = Bins.KINDS.plain.ask.find(x => x && x[0] === 'thread'); return choice('Which screws?', Object.entries(q[3]).filter(([v]) => v !== '0').sort((a, b) => a[0] - b[0]), () => val('thread'), v => { E.P.thread = Number(v); delete E.P.sizes; delete E.P.labels; wordN = -1; fitLengths(); }); }
const withNuts = () => val('nx') * val('ny') > 1;
const lengths = () => val('sizes').length ? val('sizes') : (L.usual.find(q => q[0] === E.P.thread) || [0, []])[1];
// the places follow the lengths by themselves. One length alone: in the middle of the usual ones
function fitLengths() { if (E.kind !== 'plain') return; if (!withNuts() && !E.P.sizes) E.P.sizes = [lengths()[2]]; E.hand = false; for (const x of live) if (x.sync) x.sync(); }
// typed words belong to their length, or to the nuts and washers behind the lengths: they go where it goes
function newLengths(l) { if (E.kind === 'plain') { const was = lengths(), t = val('labels') || [], out = l.map(x => t[was.indexOf(x)] || ''); out.push(t[was.length] || '', t[was.length + 1] || ''); while (out.length && !out[out.length - 1]) out.pop(); if (out.length) E.P.labels = out; else delete E.P.labels; wordN = -1; } E.P.sizes = l; fitLengths(); }
const nuts = () => tick('Places for nuts and washers', '', withNuts, v => { if (!v) { E.P.sizes = lengths().slice(); if (E.P.labels) E.P.labels = E.P.labels.slice(0, E.P.sizes.length); } E.P.nx = v ? 2 : 1; E.P.ny = v ? 4 : 1; wordN = -1; fitLengths(); });
function sizes(label) {
  const list = () => E.kind === 'plain' ? lengths() : val('sizes');
  const r = make('div', 'bb-sizes'), chips = make('div', 'bb-chips'), i = make('input'), id = 'bbn' + ++nid, say = () => E.kind === 'plain' ? 'Add a length in mm' : inches() ? 'Add a size in inches, like 3/16' : torx() ? 'Add a size, like T25' : 'Add a size in mm', t = make('label', '', say()); if (inches() || torx()) { i.type = 'text'; i.maxLength = 6; i.autocomplete = 'off'; } else { i.type = 'number'; i.inputMode = 'decimal'; i.min = 0.5; i.max = 60; i.step = 'any'; } i.id = id; t.htmlFor = id;
  const of = x => Array.isArray(x) ? x[0] : E.kind === 'sizes' ? BinsLayout.size_name(x) : String(x), big = x => Array.isArray(x) ? x[1] : x, fill = () => { chips.replaceChildren(...list().map((x, n) => { const b = button('', of(x), () => { newLengths(list().filter((_, j) => j !== n)); fill(); update(); }); b.append(make('span', '', '×')); b.setAttribute('aria-label', `Remove ${of(x)}`); b.disabled = list().length < 2; return b; })); };
  const add = () => { const l = list(), t = String(i.value).trim(), k = inches() || torx() || E.kind === 'hexkeys' ? keyOf(t, l) : Number(t.replace(',', '.')), v = E.kind === 'sizes' && Array.isArray(k) ? k[1] : k; if (!Array.isArray(v) && !(v >= 0.5 && v <= 60)) return; i.value = ''; if (l.some(x => of(x) === of(v)) || l.length >= 40) return; const up = E.kind === 'plain' || l.length > 1 && big(l[0]) < big(l[l.length - 1]); newLengths([...l, v].sort((a, b) => up ? big(a) - big(b) : big(b) - big(a))); fill(); update(); };
  i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }); const s = make('div', 'bb-add'); s.append(i, button('', 'Add', add)); r.append(make('b', '', label), make('p', 'note', E.kind === 'plain' ? 'Tap a length to take it out.' : 'Tap a size to take it out.'), chips, t, s); fill(); r.sync = fill; return r;
}
// hex keys that are not the usual ones: the name and the lengths of each. A key that was changed is [name, its thickness from corner to corner, long arm, short arm]
function measures() {
  const r = make('div', 'bb-sizes'), ms = make('details', 'bb-ms'), box = make('div', 'bb-lanes'); let was = '';
  const row = n => { const now = () => { const x = val('sizes')[n], q = Array.isArray(x) ? x[1] : x, k = L.hexkeys([...Object.entries({ ...E.P, sleeve: 0 })].map(([a, b]) => [a, a === 'sizes' ? [x] : b]))[0]; return [k[4], Math.round((Array.isArray(x) && x.length > 3 ? q : 1.14 * q) * 100) / 100, Math.round(k[1] * 10) / 10, Math.round(k[2] * 10) / 10]; };
    const put = (j, v) => { const x = now(); x[j] = v; E.P.sizes = val('sizes').map((y, m) => m === n ? x : y); was = JSON.stringify(val('sizes')) + val('arm'); };
    const c = make('div', 'bb-lane'), i = make('input'), h = make('div', 'bb-num'), t = make('label', '', 'Name'); i.type = 'text'; i.maxLength = 5; i.value = now()[0]; i.id = 'bbn' + ++nid; t.htmlFor = i.id;
    i.addEventListener('change', () => { const t = Design.printable(i.value).trim(); if (!t) { i.value = now()[0]; return; } put(0, t); fill(); update(); }); h.append(t, i); c.append(h); if (keyNames().filter(o => o === now()[0]).length > 1) c.append(make('p', 'note', 'Another key has the same name.'));
    if (!/^[0-9./]+$/.test(now()[0])) c.append(number('Thickness, corner to corner', 'mm', () => now()[1], v => put(1, v), 1, 20, 0.1));
    c.append(number('Long arm', 'mm', () => now()[2], v => put(2, v), 25, 300), number('Short arm', 'mm', () => now()[3], v => put(3, v), 10, 100)); return c; };
  const fill = () => { was = JSON.stringify(val('sizes')) + val('arm'); box.replaceChildren(...val('sizes').map((_, n) => row(n))); };
  ms.append(make('summary', '', 'Change names and lengths'), box); ms.addEventListener('toggle', () => { if (ms.open) fill(); });
  r.sync = () => { if (ms.open && !box.contains(document.activeElement) && was !== JSON.stringify(val('sizes')) + val('arm')) fill(); };
  r.append(ms, make('p', 'note', 'T-handles and folding sets do not fit here. Use a plain bin for them.')); return r;
}
// A caliper as a long tool: [whole length, across the jaws, how far the long jaws stand out from the beam, width at the display, long jaws on the right, where the jaws stop and where the display stops, both from the jaws' end]. Its beam is 18 wide, a millimeter more than usual ones on each side
const tenth = v => Math.round(v * 10) / 10, CALIPER = [236, 79, 40, 46, true, 40, 97];
const caliper = ([l, w, j, d, right, deep, end]) => { const p = [[0, w, w - j - 9], [deep, w, w - j - 9], [deep + 6, d, d / 2 - 1], [end, d, d / 2 - 1], [end + 4, 18, 9], [l, 18, 9]].map(([y, a, left]) => [y, a, right ? left : a - left]), s = Math.max(...p.map(x => x[2])); return p.map(([y, a, left]) => [y, a, tenth(s - left + a)]); };
// ... and back: null if it is another tool
function isCaliper(q) { const p = q[0] === 'profile' && q[1]; if (!p || p.length !== 6 || p.some(x => x.length < 3)) return null; const mid = p[5][2] - 9, out = p[0][2] - mid - 9; for (const right of [true, false]) { const c = [p[5][0], p[0][1], tenth(right ? out : p[0][1] - out - 18), p[2][1], right, p[1][0], p[3][0]]; if (JSON.stringify(caliper(c)) === JSON.stringify(p)) return c; } return null; }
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
    if (cal) { const now = () => isCaliper(at(n)) || cal, set = (j, v) => { const k = now().slice(); k[j] = v; k[2] = Math.min(k[2], k[1] - 18); k[0] = Math.max(k[0], 60); k[6] = Math.min(Math.max(k[6], k[5] + 10), k[0] - 14); k[5] = Math.min(k[5], k[6] - 10); put(n, 1, caliper(k)); }, side = p => (now()[4] ? p.right : p.left), upTo = m => p => { const x = side(p)(m)[0]; return [[[x, p.left(0)[1]], [x, p.left(m)[1]]]]; };
      c.append(make('p', 'note', 'Close its jaws. It lies with the display up and the jaws toward you.'));
      [['Whole length', 0, 120, 320, p => [[p.left(0), [p.left(0)[0], p.left(5)[1]]]]], ['Across both jaws', 1, 40, 160, across(0)], ['Long jaws: from the beam to their tips', 2, 15, 110, p => { const e = side(p)(0), b = side(p)(5); return [[[b[0], (e[1] + side(p)(1)[1]) / 2], [e[0], (e[1] + side(p)(1)[1]) / 2]]]; }], ['Wide at the display', 3, 20, 80, across(2)], ['From the jaws’ end to where the jaws stop', 5, 8, 90, upTo(1)], ['From the jaws’ end to where the display stops', 6, 25, 220, upTo(3)]].forEach(([t, j, a, b, f]) => c.append(lights(number(t, 'mm', () => now()[j], v => set(j, v), a, b), n, f)));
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
const wordy = () => WORDY.includes(E.kind) || E.kind === 'sizes' && val('items').length > 0;      // (sockets have their size as their word; bit sockets are named)
const WORDY = ['plain', 'parts', 'tools', 'knives', 'rounds', 'upright', 'rolls', 'grooves', 'pens'];
// drills say their sizes; one word more where the floor is free
const nameFits = () => { const q = asBin(); return T.look([...q.slice(0, 6), [...q[6].filter(x => x[0] !== 'labels'), ['labels', ['x']]], q[7]], null, 'raised').plan[3].some(t => t[5] === 'x'); };
let live = [], wordN = -1;
function wordRows() {
  const n = E.kind === 'drills' ? +nameFits() : !wordy() || E.kind === 'tools' && val('items').length || E.kind === 'grooves' && val('sizes').length ? 0 : Math.min(24, new Set(T.look(asBin(), null, 'raised').plan[3].map(t => t[7]).filter(x => x >= 0)).size); if (n + (E.P.thread || 0) * 100 + String(E.P.sizes || '') === wordN) return; wordN = n + (E.P.thread || 0) * 100 + String(E.P.sizes || '');
  $('bbwords').classList.toggle('one', n === 1 && places(asBin()) === 1);
  $('bbwords').replaceChildren(...Array.from({ length: n }, (_, j) => { const now = () => (val('labels') || [])[j] || ''; return words(E.P.thread ? `Words for ${L.thread_word(Object.entries(E.P), j) || j + 1}` : n > 1 ? `Words in ${j + 1}` : 'What should it say?', () => BinsDraw.said(now()), v => { const l = (val('labels') || []).slice(), s = /^[a-z]+\|/.exec(now()); while (l.length <= j) l.push(''); l[j] = (s && v ? s[0] : '') + v; while (l.length && !l[l.length - 1]) l.pop(); E.P.labels = l; }, E.kind === 'plain' && L.thread_word(Object.entries(E.P), j) || (E.kind === 'drills' ? 'As chosen above' : 'Nothing')); }));
}
// drill bits belong in a low drawer: its lid is just above them, so none hops out of its place. This drawer, if nothing else is in it, or a new one
function lowOffer(q) {
  if (only()) return null; const k = E.k, l = G.drawers(), d = l[k], low = Drawers.LOW[1]; if (!d || d.low || T.look(q, T.drawer(V, k, Drawers.resize(d, low)), style()).wrong.length) return null;
  const say = 'A low drawer for bins of 3 units is best for these: the floor above keeps every bit in its place.';
  if (listOf(k).every((_, j) => j === E.i)) { const L2 = l.slice(); L2[k] = Drawers.resize(d, low); return G.fits(G.ifSet(G.settingsFor(L2))) ? [say, 'Make this drawer low', () => { G.setMany(G.settingsFor(L2)); update(); }, true] : null; }
  if (E.i >= 0 || !T.spot(q, [], room(k).W, room(k).D) || l.length >= Drawers.MOST) return null;
  const nd = { ...Drawers.resize(d, low), text: '', things: [T.spot(q, [], room(k).W, room(k).D)] }, L2 = [...l.slice(0, k + 1), nd, ...l.slice(k + 1)]; if (!G.fits(G.ifSet(G.settingsFor(L2)))) return null;
  return [say, 'Put it in a new low drawer', () => finish(() => { at = k + 1; was = UI.picked; sel = 0; UI.redo(L2, [...l.map((_, j) => j).slice(0, k + 1), undefined, ...l.map((_, j) => j).slice(k + 1)]); }), true];
}
// how high a bin is: by itself, or as somebody says. A plain one is by itself as high as a finger reaches in easily
function heights() {
  const own = () => { easy(); return E.u > 0 && !E.easy; }, dr = room(E.k), able = E.kind === 'plain' && !only(), n = number('Height', () => `${7 * (E.u || 1)} mm`, () => { easy(); return E.u || 1; }, v => { E.u = v; E.easy = false; }, 1, 30); n.need = own;
  return [choice('How high?', [...(able ? [['easy', 'Easy to reach in']] : []), ['low', 'As low as it can'], ['own', 'I choose']], () => own() ? 'own' : E.easy ? 'easy' : 'low', v => {
    if (v === 'own') { E.u = E.u || Math.max(1, Math.ceil((T.look(asBin(), dr, style()).high - 4.4) / 7 - 0.01)); E.easy = false; } else { E.easy = v === 'easy'; E.u = 0; if (v === 'low') delete E.P.rise; } }), n];
}
function questions() {
  const K = Bins.KINDS[E.kind], cut = K.ask.indexOf(null), now = K.ask.slice(0, cut < 0 ? undefined : cut), later = cut < 0 ? [] : K.ask.slice(cut + 1).filter(q => !(E.kind === 'knives' && q[0] === 'hand' && val('items').length)), dr = room(E.k), size = [
    number('Squares wide', '', () => stood(sizeNow())[0], v => { hold(); E[E.turn % 2 ? 'd' : 'w'] = v; }, 1, T.MOST), number('Squares deep', '', () => stood(sizeNow())[1], v => { hold(); E[E.turn % 2 ? 'w' : 'd'] = v; }, 1, T.MOST)];
  if (!dr.fixed) size.push(...heights());
  $('bbask').classList.toggle('plain', E.kind === 'plain' && places(asBin()) <= 1); $('bbask').classList.toggle('long', K.list && K.list[0] === 'shapes'); $('bbshelf').hidden = true; $('bbask').hidden = $('bbfoot').hidden = false; $('bbback').hidden = false; $('bbback').textContent = E.i < 0 ? 'Back' : 'Another thing'; $('bbtitle').textContent = E.i < 0 ? E.title || name(asBin()) : `Change: ${name(listOf(E.k)[E.i])}`; $('bbput').textContent = E.i >= 0 ? 'Done' : only() ? 'Add it' : 'Put it in the drawer'; $('bbbody').scrollTop = 0;
  const first = [...(E.kind === 'plain' && E.P.thread > 0 ? [thread()] : []), ...(['plain', 'parts'].includes(E.kind) ? size : []), ...(K.list ? [E.kind === 'knives' || E.kind === 'tools' ? sized() : K.list[0] === 'items' ? lanes() : K.list[0] === 'shapes' ? shapes() : E.kind === 'plain' ? (E.P.thread > 0 ? [sizes('Lengths'), nuts()] : null) : val('sizes').length || E.kind !== 'grooves' && !(E.kind === 'sizes' && val('items').length) ? sizes('Sizes') : null] : []), ...(E.kind === 'lanes' ? [] : now.map(ask)), ...(E.kind === 'knives' && val('items').length ? [ask(K.ask.find(q => q && q[0] === 'hand'))] : []), ...(E.kind === 'hexkeys' ? [measures()] : [])].flat().filter(Boolean);      // (the hand is asked at once when there is only the list)
  if (E.kind === 'tools') first.unshift(...first.splice(1, 1));      // screwdrivers or pliers? before their list
  if (E.kind === 'lanes') first.unshift(...now.map(ask));
  const more = [...later.map(ask), ...(['plain', 'parts'].includes(E.kind) ? [] : size), number('Extra room around each thing', 'mm', () => val('play'), v => { E.P.play = v; }, 0, 3, 0.1)];
  if (!dr.fixed) { if (L.can_light.includes(E.kind)) { const t = tick('Hollow feet', 'Uses less plastic. The floor inside is then not flat between the things.', () => val('light'), v => { E.P.light = v ? 1 : 0; }); /* a plain bin whose floors all go down into the feet has nothing left to take out */ t.need = () => E.kind !== 'plain' || T.look(asBin(), dr, style()).plan[1].some(c => c[0] === 'tub' && c[2] === 0); more.push(t); }
    const f = words('Words on the front side', () => val('front'), v => { if (v) E.P.front = v; else delete E.P.front; }, 'Nothing'); f.need = () => !!val('front') || L.front_room(T.look(asBin().map((x, i) => i === 6 ? [...x.filter(a => a[0] !== 'front'), ['front', 'A']] : x), dr, style()).plan); more.push(f); }
  live = [...first, ...more]; $('bbfirst').replaceChildren(...first, ...(K.note ? [make('p', 'note', K.note)] : [])); $('bbmore').replaceChildren(...more); $('bbmorebox').open = false; wordN = -1; $('bbroom').replaceChildren(); update();
}
const sizeNow = () => { if (E.hand) return [E.w, E.d]; const q0 = T.bin([E.kind, 0, 0, 1, 1, 0, Object.entries(E.P), E.u]), q = q0 && T.fitted(q0, room(E.k), style()), m = q && T.least(q, room(E.k), style()); return m || [E.w || 1, E.d || 1]; };
// a turned bin says its size as it stands in the drawer, like the list and the picture
const stood = ([w, d]) => E.turn % 2 ? [d, w] : [w, d];
const hold = () => { if (!E.hand) { [E.w, E.d] = sizeNow(); E.hand = true; } };
const asBin = () => { easy(); const [w, d] = sizeNow(), t = E.turn, o = E.at ? [0, ...E.at] : E.i >= 0 ? listOf(E.k)[E.i] : [0, 0, 0], q = T.bin([E.kind, o[1], o[2], ...(t % 2 ? [d, w] : [w, d]), t, Object.entries(E.P), E.u]); return q ? T.fitted(q, room(E.k), style()) : T.bin([E.kind, 0, 0, w, d, 0, [], E.u]); };
// how words and marks are made: here too, where one sees that a bin has some. It counts for all bins
function marksRow() {
  const f = room(E.k).fixed, foc = document.activeElement && document.activeElement.id; $('bbmarks').hidden = !T.worded(asBin(), f); mark('bbstyle', style()); $('bbstylenote').textContent = `${styleNote(f)} This is for all your bins.`; $('bbink').replaceChildren(...inks('bbink-', f, () => update()));
  if (foc && /^bbink-/.test(foc) && $(foc)) $(foc).focus();
}
// after every answer. quiet: letters are being typed
function update(quiet) {
  if (!quiet) { wordRows(); marksRow(); for (const r of live) { if (r.sync) r.sync(); if (r.need) r.hidden = !r.need(); } }
  const q = asBin(), dr = room(E.k), see = T.look(q, dr, style()), b = T.own(q), W = b.w * GU, D = b.d * GU, m = { ...see, plan: see.plan.slice() }, many = new Set(see.plan[3].map(t => t[7]).filter(x => x >= 0)).size > 1;
  m.plan[3] = see.plan[3].map(t => t[5] || !many || !wordy() ? t : [...t.slice(0, 5), String(t[7] + 1), ...t.slice(6)]);
  $('bbpic').innerHTML = BinsDraw.card(q, m, true); $('bbsize').textContent = squares(...stood([b.w, b.d])); $('bbsizemm').textContent = `${stood([W, D]).join(' × ')} mm, ${mm(see.high)} high${see.top > see.high + 1 ? `, ${mm(see.top)} with the things in it` : ''}`;
  const least = E.hand && Bins.KINDS[E.kind] ? T.least([q[0], 0, 0, 1, 1, 0, q[6], q[7]], dr, style()) : null, out = [];
  const long = E.kind === 'tools' ? val('items').filter(q => q[1] > T.MOST * GU - 15) : [];
  if (long.length) out.push([`${long[0][0] || 'The longest'} is ${mm(long[0][1])} long, longer than the largest bin (${T.MOST} squares). Take it out of the list and keep it somewhere else.`]);
  else if (E.kind === 'wrenches' && val('way') === 'flat' && see.wrong.some(w => w.what === 'wide') && flatOnes(q, dr)) { const all = val('sizes').length, n = flatOnes(q, dr); out.push([`${all} wrenches do not fit flat into one bin, ${n} do. Take ${all - n === 1 ? 'one' : all - n} out, or let them stand on edge: that takes half the width.`, 'Stand them on edge', () => { E.P.way = 'edge'; E.hand = false; update(); }]); }
  else if (see.wrong.some(w => w.what !== 'high')) out.push(['Not everything fits in this size.', least && 'Make it bigger', () => { E.hand = false; update(); }]);
  else if (least && !['plain', 'parts'].includes(E.kind) && least[0] * least[1] < b.w * b.d) out.push([`It can be smaller: ${squares(...stood(least))}.`, 'Make it smaller', () => { E.hand = false; update(); }, true]);
  if (E.kind === 'tools' && !quiet && val('items').length > 2 && !see.wrong.length) { const o = Bins.shorter(E.P, [b.w, b.d]); if (o) out.push([`In another order they need only ${squares(o.w, o.d)}.`, 'Change the order', () => { const l = val('items'), s = E.typed && E.typed[1] === JSON.stringify(l) ? Bins.toolTexts(E.typed[0]) : []; if (s.length === l.length) E.typed = [o.items.map(q => s[l.indexOf(q)]).join(', '), JSON.stringify(o.items)]; E.P.items = o.items; E.hand = false; questions(); }, true]); }
  // handles differ between makers: a guessed length may be 11 too short, and then it matters if the bin ends right behind it
  if (E.kind === 'tools' && val('way') === 'round' && !see.wrong.length && E.typed && E.typed[1] === JSON.stringify(val('items'))) { const t = Bins.toolTexts(Design.printable(E.typed[0])).map(s => Bins.readTool(s, 'round')).find(x => x.guess && x.item[1] + 10.5 + (x.item[2] < 20 ? 5 : 11) > b.d * GU - 3); if (t) out.push([`Measure ${t.item[0]} before you print, from end to end. I guessed ${mm(t.item[1])}, and there is no room behind it if yours is longer.`]); }
  // a plain bin is low so that fingers reach the floor. In a drawer of its own height the drawer above is its lid
  if (['plain', 'parts'].includes(E.kind) && !only() && !dr.fixed && dr.room - see.high > 3) {
    const u = lower(E.k, q, E.i), lid = V('covered_drawers');
    out.push([`${mm(dr.room - see.high)} stay open above this bin.${u ? '' : ' Something else in this drawer, or the cabinet, needs this height.'}`,
      u && `Make the drawer lower: ${7 * u} mm${u < 4 ? ' (experimental)' : ''}`, () => { const l2 = G.drawers().slice(); l2[E.k] = Drawers.resize(l2[E.k], heightOf(u)); G.setMany(G.settingsFor(l2)); update(); }, true, E.kind === 'plain' && lid && dr.room >= 7 * dr.u + Bins.LIP && ['Make the walls higher', () => { E.easy = false; E.u = dr.u; E.P.rise = 1; update(); }]]);
  }
  // a place in a thing's own shape: sometimes an empty bin does it as well
  if (E.kind === 'trace') { const plain = Bins.plainer(E.P), go = (kind, set) => () => { E = { k: E.k, i: E.i, kind, P: Object.fromEntries(Bins.pairs(Bins.KINDS[kind].sets[set])), w: 0, d: 0, u: 0, turn: 0, hand: false, set: '' }; first([2, 2]); questions(); };
    if (plain) out.push([plain, 'Show an empty bin', go('plain', /compartments/.test(plain) ? 'Two compartments' : 'One big bin'), true]); }
  // how much goes in, and what can get from one place into the next
  if (['plain', 'parts'].includes(E.kind)) {
    const many = Bins.holds(E.P, see.plan), n = see.plan[1].filter(c => c[0] === 'tub' || c[0] === 'shell').length, open = Math.max(0, dr.room - see.high), gap = (V('cover_gap') || 1) + open; const beads = E.kind === 'parts' && /beads? /.test(many), tip = E.kind !== 'parts' ? '' : beads ? ' For tiny beads, many colors, or to take them along, a bead box with lids is better.' : n > 1 ? ' Bowls are for things that you fish out one by one. For bigger ones, an empty bin with compartments does it with a third less plastic.' : '';
    if (many) out.push([many + tip, '', null, true]);
    if (!only() && V('covered_drawers') && open <= 3 && see.plan[1].some(c => c[0] === 'spout')) out.push([`The low corners leave ${Math.round((gap + 4) * 10) / 10} mm open under the drawer above. If the cabinet tips over, small things get out there.`, 'Raise the corners', () => { E.P.pour = 0; update(); }, true]);
    if (E.kind === 'plain' && see.plan[9] && see.plan[9].length) out.push(['The measure under each name is as long as the screw, with a gap at every 5 mm. Hold a stray screw against it to see where it belongs. Countersunk screws count with their head, all others without.', '', null, true]);
    if (!only() && (n > 1 || E.kind === 'parts') && !V('covered_drawers')) out.push(['Nothing closes this bin from above. If the cabinet tips over, small things fall out. With covered drawers, the drawer above is the lid.', 'Cover the drawers', () => { G.setMany({ covered_drawers: true }); update(); }, true]);
    else if (!only() && open <= 3) { const t = Bins.thinner(E.P, gap + 0.5, n); if (t) out.push([`If the cabinet tips over, ${t} can slip through the gap of ${Math.round(gap * 10) / 10} mm under the drawer above into the next place.`, '', null, true]); }
  }
  if (E.kind === 'parts' && !val('waves') && (val('labels') || []).some(t => /washer|sequin/i.test(t))) out.push(['Washers and sequins lie flat and are hard to pick up from a smooth floor. Narrow ridges help.', 'Add ridges', () => { E.P.waves = 1; update(); }, true]);
  // screws that are too long to stand there: say so
  if (E.kind === 'plain' && E.P.thread > 0 && val('sample')) { const up = see.plan[1].filter(c => c[0] === 'hold').map(c => c[7]), no = lengths().filter(x => !up.includes(x)); if (no.length) out.push([`No screw stands there to be looked at for M${E.P.thread} × ${no.join(', ')}: too long for the height of this bin${no.includes(4) ? ', or too short to be taken out' : ''}.`, '', null, true]); }
  // round things: whether they stand or lie in this drawer, and what that costs
  const h = see.wrong.find(w => w.what === 'high'), c = T.standing(q, dr, style()), raise = u => () => { const l = G.drawers().slice(); l[E.k] = Drawers.resize(l[E.k], heightOf(u)); G.setMany(G.settingsFor(l)); update(); }, lies = T.find(q[6], 'way') === 'lie', down = h && !lies && c && c.lie && c.lie.fits && ['Lay them down', () => { E.P.way = 'lie'; E.hand = false; update(); }];
  // rolls: standing or lying side by side, never one under another; how many of them this drawer has room for that way
  const ways = Bins.KINDS[q[0]] && Bins.KINDS[q[0]].ways && Bins.KINDS[q[0]].ways(Object.fromEntries(q[6]), see.plan), asked = E.P.count || 0;
  const lying = n => { const P = { ...E.P, ...ways.lie, count: n, narrow: Math.min(E.P.narrow || 0, n) }, b = T.fitted(T.bin([E.kind, 0, 0, 1, 1, 0, Object.entries(P), 0]), dr, style()), m = T.least(b, dr, style()); if (!m || !T.goesOn(m, dr)) return null; b[3] = m[0]; b[4] = m[1]; return T.look(b, dr, style()).wrong.length ? null : P; };
  let some = ways && ways.stands ? asked : 0; while (some > 0 && !lying(some)) some--;
  const lie = some ? [some === asked ? 'Lay them flat' : `Lay ${some} flat, side by side`, () => { Object.assign(E.P, lying(some)); E.hand = false; E.u = 0; update(); }] : null;
  if (h && !(E.kind === 'knives' && !only() && b.d > deepest())) { const u = higher(E.k, q); out.push([`It is ${mm(h.need)} high with the things in it. This drawer has room for ${mm(h.have)}.${down ? ` Lying down they fit, on ${squares(...c.lie.squares)}.${val('way') === 'stand' ? ' Bottles can leak that way.' : ''}` : ''}`, u && 'Make the drawer higher', raise(u), false, down || lie]); }
  else if (ways) out.push(standing(ways, lie, dr));
  if (c && c.stand && c.lie && lies && E.P.way === 'auto') { const n = q.slice(); n[6] = q[6].map(x => x[0] === 'way' ? ['way', 'stand'] : x); const u = higher(E.k, n); out.push([`This drawer is too low to stand them, so they lie down. Standing they take ${squares(...c.stand.squares)}.`, u && 'Make the drawer higher', raise(u), true]); }
  if (c && c.stand && c.stand.fits && c.lie && lies && E.P.way === 'lie' && (Bins.KINDS.rounds.sets[T.setOf(q)] || {}).way === 'auto' && c.stand.squares[0] * c.stand.squares[1] < c.lie.squares[0] * c.lie.squares[1]) out.push([`There is room to stand them: ${squares(...c.stand.squares)}.`, 'Stand them up', () => { E.P.way = 'auto'; E.hand = false; update(); }, true]);
  if (E.kind === 'rounds' && val('high') < 14 && !lies) out.push(['Things lower than 14 mm are hard to take out of a hole. Bowls for small things are better.', '', null, true]);
  if (E.kind === 'knives') knifeWords(q, b, see, out);
  if (inTwo(q)) out.push([`It is printed in two parts: a small one in front for the handles, and one for the blades. ${only() ? 'Both must stand on a Gridfinity plate or on the printed grid for your drawer: that keeps them in line.' : 'Both stand on the Gridfinity plate that is the bottom of this drawer: it keeps them in line.'} Between them the drawer stays empty, which saves plastic.`, '', null, true]);
  else if (big(q, E.k) && E.kind === 'wrenches' && val('way') === 'flat') { const all = val('sizes').length, n = flatOnes(q, dr); out.push([`${n ? `${all} wrenches do not fit flat into one bin that the ${bedName()} can print; ${n} do` : `The ${bedName()} cannot print a bin this big`}. Take ${n && all - n === 1 ? 'one' : 'some'} out, or let them stand on edge: that takes half the width.`, 'Stand them on edge', () => { E.P.way = 'edge'; E.hand = false; update(); }]); }
  else if (big(q, E.k)) out.push([`The ${bedName()} cannot print a bin this big.${E.kind === 'knives' ? ' A sheath cannot be cut in half: only shorter knives, or a larger printer, help here.' : b.w > 2 || b.d > 2 ? ' Make two smaller ones.' : ''}`]);
  const ground = Bins.ground(b, see.plan); if (ground) out.push([ground, '', null, true]);
  const tip = Bins.KINDS[q[0]] && Bins.KINDS[q[0]].hint, said = tip && tip(Object.fromEntries(q[6]), see.plan); if (said) out.push([said, '', null, true]);
  if (E.kind === 'scissors') { const l = val('items').map(x => x[2]); if (l.length > 1 && Math.min(...l) < 0.6 * Math.max(...l)) out.push(['Small and big pairs together take a lot of room. A bin of its own is better for the small ones.', '', null, true]); }
  if (E.kind === 'lanes') out.push(...lanesHelp(see, dr, q));
  if (E.kind === 'drills' && !see.wrong.length) { const l = lowOffer(q); if (l) out.push(l); }
  const thin = !only() && (E.kind === 'pens' && !(val('head') > val('d')) || E.kind === 'grooves' && !val('sizes').length) && Drawers.instead({ d: val('d'), length: val('length'), count: val('count'), squares: b.w * b.d }, V), go = thin && thinDrawer(thin.lane);
  if (go) out.unshift([`Better: a drawer of their own, only ${mm(thin.h)} high. It holds ${thin.holds} side by side, and all of them are seen. This bin holds ${val('count')}.${thin.covers ? CLOSES : ''}`, 'Make that drawer', go, true]);
  // said at once, not only at the button; the button then shows what can be done
  if (!(E.kind === 'knives' && b.d > deepest()) && !inTwo(q) && !see.wrong.length && !big(q, E.k) && !placeIt(E.k, E.i, q, dr)) out.unshift([`${T.spot(q, [], dr.W, dr.D) ? 'No room for it beside the other things in this drawer' : `This drawer is too small for it: it has ${squares(dr.W, dr.D)}`}.`, '', null, true]);
  $('bbwhy').replaceChildren(...out.map(notice)); if (!quiet) $('bbroom').replaceChildren(); if (beside) keepIt(quiet);
}
// beside the picture: this answer is part of the design now
function keepIt(quiet) {
  if (JSON.stringify(asBin()) === JSON.stringify(listOf(E.k)[E.i])) return; const s = beside; s.busy = true; tag = quiet ? `bin${E.k}.${E.i}` : undefined; try { put(); } finally { s.busy = false; tag = undefined; }
}
let tag;
// what has to be said about knives before the button: how they go in, whether they lean, and where such a long bin can go at all
function knifeWords(q, b, see, out) {
  out.push(['The knives go in edge down, handles in front.', '', null, true]); const dr = room(E.k);
  if (q[7] && !E.u) { const u = higher(E.k, [...q.slice(0, 7), 0]); out.push(['This drawer is low, so the knives lean over.', u && 'Make the drawer higher', () => { const l = G.drawers().slice(); l[E.k] = Drawers.resize(l[E.k], heightOf(u)); G.setMany(G.settingsFor(l)); update(); }, true]); }
  if (only()) { if (b.d > dr.D || b.w > dr.W) out.unshift([`These knives need a drawer at least ${b.w * GU} mm wide and ${b.d * GU} mm deep inside.`]); return; }
  const most = deepest(); if (b.d <= most) return;
  const bin = P => T.bin(['knives', 0, 0, 1, 1, 0, Bins.pairs(P), 0]), ok = Object.entries(Bins.KINDS.knives.sets).find(([, P]) => { const m = T.least(bin(P), dr, style()); return m && m[1] <= most && m[0] <= 8; });
  out.unshift([`These knives need a drawer ${b.d} squares deep. The deepest cabinet your ${bedName()} can make has ${most}. They do fit in a drawer you already have, if it is at least ${b.w * GU} mm wide, ${b.d * GU} mm deep and ${Math.ceil(see.high + 1)} mm high inside.`, 'Use a drawer I have', () => {
    const P = { ...E.P }; G.setMany({ only_bins: true, own_drawer_width: Math.max(V('own_drawer_width'), b.w), own_drawer_depth: Math.max(V('own_drawer_depth'), b.d) }); sel = -1; E = { k: 0, i: -1, kind: 'knives', P, w: 0, d: 0, u: 0, turn: 0, hand: false }; questions(); }, false, ok && [`Take “${ok[0]}” instead`, () => { E.P = Object.fromEntries(Bins.pairs(ok[1])); E.hand = false; questions(); }]]);
}
const inTwo = q => (E.half >= 0 || big(q, E.k)) && twoParts(q, E.k);
// rolls can stand or lie: how it is now, and the button for the other way
function standing(ways, lie, dr) {
  if (ways.stands) return ['Standing, every roll is a stripe of its color. Lying flat, they need less height and more squares.', '', null, true, lie];
  const P = { ...E.P, ...ways.stand }, q = T.bin([E.kind, 0, 0, 1, 1, 0, Object.entries(P), 0]), need = T.look(q, null, style()).top, high = need > (dr.fixed ? dr.room + 0.4 : dr.room) + 0.05, u = high ? higher(E.k, q) : 0;
  return [high ? `Standing, they need ${mm(need)}. This drawer has room for ${mm(dr.fixed ? dr.room + 0.4 : dr.room)}, so they lie flat.` : `They lie flat. Standing, they need ${mm(need)} of height and fewer squares.`, !high ? 'Stand them up' : u ? 'Stand them up in a higher drawer' : '', () => {
    Object.assign(E.P, ways.stand); E.hand = false; E.u = 0; if (u) { const l = G.drawers().slice(); l[E.k] = Drawers.resize(l[E.k], heightOf(u)); G.setMany(G.settingsFor(l)); } update(); }, true];
}
// wrenches that lie flat: how many of them the largest bin has room for; 0: all of them
function flatOnes(q, dr) {
  const fits = l => { const b = [q[0], 0, 0, 1, 1, 0, [...q[6].filter(x => x[0] !== 'sizes'), ['sizes', l]], q[7]], m = T.least(b, dr, style()); if (!m) return false; b[3] = m[0]; b[4] = m[1]; return !big(b, E.k); }, all = val('sizes'); if (fits(all)) return 0;
  for (let l = all; l.length > 1;) { const one = l.map((_, i) => l.filter((_, j) => j !== i)), ok = one.find(fits); if (ok) return ok.length; l = one[0]; } return 0;
}
// lanes: what helps when it does not fit: a higher drawer, fewer on each other, or two bins
function lanesHelp(see, dr, q) {
  const out = [], now = () => E.P, fits = o => T.least([q[0], 0, 0, 1, 1, 0, Object.entries({ ...now(), ...o }), q[7]], dr, style()), go = o => () => { Object.assign(E.P, o); E.hand = false; update(); }, u = val('drawer'), n = val('people'), wide = see.wrong.some(w => w.what !== 'high');
  if (wide && u > 0 && !fits({})) { let v = u + 1; while (v <= 12 && !fits({ drawer: v })) v++; if (v <= 12) out.push([`With fewer on each other it gets too big. In a drawer of ${v} units it fits.`, `Use ${v} units`, go({ drawer: v })]); }
  if (!wide && dr && dr.u && see.wrong.length && u !== dr.u && fits({ drawer: dr.u })) out.push(['Or put fewer on each other. Then the bin gets bigger, and this drawer is high enough.', 'Fewer on each other', go({ drawer: dr.u })]);
  if (n > 6 && fits({ people: Math.ceil(n / 2) }) && (wide || q[3] * q[4] > 30)) out.push([`Two bins, each for ${Math.ceil(n / 2)} people, are easier to print and to carry.`, `Make one for ${Math.ceil(n / 2)}`, go({ people: Math.ceil(n / 2) }), !wide]);
  return out;
}
function notice([text, fix, go, calm, second]) { const d = make('div', `notice${calm ? ' calm' : ''}`); d.append(make('span', '', text)); if (fix) { const a = make('div', 'actions'); a.append(button('', fix, go)); if (second) a.append(button('', ...second)); d.append(a); } else if (second) { const a = make('div', 'actions'); a.append(button('', ...second)); d.append(a); } return d; }
// into the drawer; when there is no room, what could be done
$('bbput').addEventListener('click', () => put());
function put() {
  const q = asBin(), k = E.k, i = E.i, l = listOf(k), dr = room(k), two = inTwo(q);
  if (two || E.half >= 0) { const rest = l.filter((_, j) => j !== i && j !== E.half), s = T.spot(q, rest, dr.W, dr.D, E.at || want || undefined); if (s) { const n = [...rest, ...(twoParts(s, k) || [s])]; if (!two || n.length > rest.length + 1) { sel = n.length - 1; finish(() => G.setMany({ ...wide(), ...settingsWith(k, n) })); return; } } }
  const n = two ? null : placeIt(k, i, q, dr); if (n) { sel = i < 0 ? n.length - 1 : i; if (i >= 0) calm = { k, i, was: before(k, i), now: n }; finish(() => G.setMany({ ...wide(), ...settingsWith(k, n) }, tag)); return; }
  const out = [], L0 = G.drawers();
  if (!only()) {
    if (i < 0) L0.forEach((d, j) => { if (j !== k && goesIn(d) && ['gridfinity', 'things'].includes(d.bottom) && out.length < 3) { const r = room(j), s = T.spot(q, d.things, r.W, r.D); if (s) out.push([`Put it in ${G.drawerName(j)}`, () => { at = j; sel = d.things.length; keep(j, [...d.things, s]); }]); } });
    const base = two ? l.filter((_, j) => j !== i && j !== E.half) : l, big = wider(base, two ? -1 : i, q); if (big && two) big.list = [...base, ...(twoParts(big.list[big.list.length - 1], k) || [])]; if (big) out.push([`Make the cabinet ${big.W} wide and ${big.D} deep`, () => { sel = two ? big.list.length - 1 : i < 0 ? l.length : i; G.setMany({ ...wide(), grid_width: big.W, grid_depth: big.D, ...settingsWith(k, big.list) }); }]);
    if (i < 0 && T.spot(q, [], dr.W, dr.D)) { const nd = { ...L0[k], text: '', things: two && twoParts(T.spot(q, [], dr.W, dr.D), k) || [T.spot(q, [], dr.W, dr.D)], bottom: 'gridfinity', lane: '', layout: [] }, L2 = [...L0.slice(0, k + 1), nd, ...L0.slice(k + 1)]; if (L2.length <= Drawers.MOST && G.fits(G.ifSet(G.settingsFor(L2)))) out.push(['Put it in a new drawer', () => { at = k + 1; was = UI.picked; sel = 0; UI.redo(L2, [...L0.map((_, j) => j).slice(0, k + 1), undefined, ...L0.map((_, j) => j).slice(k + 1)]); }]); }
  }
  const d = make('div', 'notice'), a = make('div', 'actions'), never = !T.spot(q, [], dr.W, dr.D); d.append(make('b', '', 'No room for it'), make('div', '', `It needs ${squares(q[3], q[4])}.${out.length ? '' : never && !only() ? ` This drawer has ${squares(dr.W, dr.D)}.` : !l.some((_, j) => j !== i && j !== E.half) ? ` This drawer has ${squares(dr.W, dr.D)}.${only() ? ' If yours is bigger, type its size first.' : ''}` : only() ? ' Take something out first, or make it smaller.' : ' Take something out first.'}`)); for (const [t, f] of out) a.append(button('', t, () => finish(f))); d.append(a); d.setAttribute('role', 'alert'); $('bbroom').replaceChildren(d); d.scrollIntoView({ block: 'nearest' });
}
const wide = () => only() || document.body.classList.contains('ws') || !V('drawer_open') ? {} : { drawer_open: far(E ? E.k : which()) };
const finish = f => { if (beside) { f(); return; } const put = E.i < 0; f(); want = null; box.close(); const e = view.querySelector('.bn.sel'); if (e) e.focus({ preventScroll: true }); if (put && !still.matches) { const s = view.querySelector('.bn.sel'); if (s) s.classList.add('new'); } }, still = matchMedia('(prefers-reduced-motion: reduce)');
// the smallest cabinet in which this drawer has room for it
function wider(l, i, q) {
  const W0 = V('grid_width'), D0 = V('grid_depth'); let best = null;
  for (let W = W0; W <= 8; W++) for (let D = D0; D <= 8; D++) if ((W > W0 || D > D0) && (!best || W * D < best.W * best.D)) { const list = place(l, i, q, { W, D }); if (list && G.fits(G.ifSet({ grid_width: W, grid_depth: D }))) best = { W, D, list }; }
  return best;
}

// how far the picture opens drawer k: as far as the real one goes (units.js knows how far that is)
// one height for several bins. -> [what they have now, in units: null if it differs, in mm, set(units; 0: as low as each can be)]
function together(k, is) {
  const l = listOf(k), dr = room(k), high = is.map(i => T.look(l[i], dr, style()).high), u = is.map((i, j) => l[i][7] || Math.max(1, Math.ceil((high[j] - 4.4) / 7 - 0.01)));
  return [u.every(x => x === u[0]) ? u[0] : null, high.every(x => Math.abs(x - high[0]) < 0.5) ? high[0] : null, v => keep(k, l.map((q, i) => { if (!is.includes(i)) return q; const o = q.slice(); o[7] = v; if (!v) o[6] = q[6].filter(x => x[0] !== 'rise'); return T.fitted(T.bin(o), dr, style()); }), {}, 'high' + is.join()), is.every(i => !l[i][7])];
}
const far = (k = V('num_drawers') - 1) => { const d = !only() && G.drawers()[k]; return d ? Math.ceil(Render.U.opens(G.paramValues(), d)) : 0; };
// for a bin that is pulled in the 3D picture (grips.js), as in the plan. plan: the list with bin i (or all of is) at x, y, or null; take: that list for the drawer
const planned = (k, i, is, x, y) => { const l = listOf(k), dr = room(k); return is && is.length > 1 ? shift(l, is, x - l[i][1], y - l[i][2], dr) : T.put(l, i, x, y, dr.W, dr.D); };
const api = window.BinsUI = { plan: planned, sameInk, ownInks, add(k, to) { want = Array.isArray(to) ? to : null; open(k, -1); }, take(k, l, i, is) { at = k; was = UI.picked; sel = i; also = is && is.length > 1 ? is.slice() : []; keep(k, l); }, seen: null, ask: ask1, home: atHome, choose(k, i, is) { at = k; was = UI.picked; sel = i; also = is ? is.slice() : []; show(); }, get sel() { return sel; }, get also() { return some().slice(); }, word, heightRow, several(k, i) { at = k; was = UI.picked; sel = i; also = []; several = true; show(); }, tools: { remove, ...Object.fromEntries(['Turn', 'Copy'].map(n => [n.toLowerCase(), () => TOOLS.find(x => x[0] === n)[2]()])) }, list: listOf, room, icon: q => T.look(q, null, style()), show, open, far, name, measure: measureIt, takes: k => goesIn(G.drawers()[k]), get at() { return at; } };
}
