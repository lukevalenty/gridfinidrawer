// The list on the left of the workspace (workspace.js): the project, its cabinets as they stand, the drawers of each (the top drawer on top), and the bins in each drawer.
//   Tree.draw(sel)          brings the lines up to date; the selected one is marked and in view
//   Tree.rename(sel)        its name becomes a box to type in, right there
//   Tree.on = { select(sel, how), act(what, sel), hover(sel | null), drop(what, to) }    set by workspace.js
// A line is known by its key: 'p', 'c:<id>', 'd:<id>:<k>', 'b:<id>:<k>:<i>'. Lines that stay keep their element, so the keyboard stays where it is.
// DRAGGING: with a mouse from anywhere on a line; with a finger from the grip at the end of the selected line (the list still scrolls from everywhere else).
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, V = n => G.value(n), SHUT = 'gfd-tree-v1';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  project: '<path d="M3 21V11h9v10zM12 21V3h9v18zM12 12h9"/>', cab: '<path d="M5 3h14v18H5zM5 9h14M5 15h14M10.500 6h3M10.500 12h3M10.500 18h3"/>', drawer: '<path d="M3 7h18v10H3zM9.500 12h5"/>', own: '<path d="M3 6h18v12H3zM3 9h18"/>', base: '<path d="M5 4v9h14V4M3 13h18v4H3zM6 17v3M18 17v3"/>', bin: '<path d="M4 7l2 12h12l2-12zM4 7h16"/>',
  lanes: '<path d="M3 7h18v10H3zM7 10v4M11 10v4M15 10v4M19 10v4"/>', dividers: '<path d="M3 7h18v10H3zM9 7v10M15 7v10M9 12h6"/>', plus: '<path d="M12 5v14M5 12h14"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.6"/>', grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>', fold: '<path d="M9 6l6 6-6 6"/>',
};
const box = $('tree'), on = { select() {}, act() {}, hover() {}, drop() {} }, rows = new Map();
let L = [], now = { type: 'project' }, open = (() => { try { return JSON.parse(localStorage.getItem(SHUT)) || {}; } catch (_) { return {}; } })(), editing = null;
const keyOf = s => !s || s.type === 'project' ? 'p' : s.type === 'cab' ? `c:${s.id}` : s.type === 'base' ? `f:${s.id}` : s.type === 'drawer' ? `d:${s.id}:${s.k}` : `b:${s.id}:${s.k}:${s.i}`;
const isOpen = (key, usual) => open[key] ?? usual, setOpen = (key, v) => { open[key] = v; G.store(SHUT, JSON.stringify(Object.fromEntries(Object.entries(open).slice(-300)))); };

// ---------------------------------------------------------------- what the lines say
// (things are added in Design only; in Print and Instructions the list chooses what the page is about)
const designing = () => !window.UI || !['Print', 'How'].includes(UI.tab);
const nameOfDrawer = (d, k, n) => d.text || `Drawer ${Drawers.no(k, n)}`, count = (n, a, b) => `${n} ${n === 1 ? a : b}`;
function inside(d, get) { if (d.things.length) return count(d.things.length, 'bin', 'bins'); if (d.bottom === 'flat') return 'open'; if (Drawers.isLane(d.bottom)) return count(Drawers.lanes(d, get('grid_width')), 'lane', 'lanes'); if (d.bottom === 'dividers') { const z = Bottoms.shape(d.layout.length ? d.layout : Bottoms.usual(get('grid_width'), get('grid_depth')), get('grid_width') * 42, get('grid_depth') * 42); return count(z.rooms, 'compartment', 'compartments'); } return ''; }
function lines() {
  const P = Project.now, out = [{ key: 'p', s: { type: 'project' }, level: 1, icon: 'project', name: Project.title, blank: !P.name, meta: '', kids: false }], few = P.items.reduce((n, i) => n + (Project.isOwn(i.state) ? 0 : Drawers.list(Project.facts(i.id).get).reduce((m, d) => m + d.things.length, 0)), 0) <= 12, add = (key, level, text, what, s) => out.push({ key: '+' + key, add: what, s, level, icon: 'plus', name: text, meta: '' });
  const bins = (id, k, list, level) => { const S = Shared.bins(list, Project.facts(id).get('bin_label_style')), N = list.map(BinsUI.name), T = Things.told(list.map((q, i) => `${N[i]} ${Math.min(q[3], q[4])} ${Math.max(q[3], q[4])}`), list, '\n').map(t => t.split('\n')[1]);      /* (T: the height, where only that tells two apart) */
    list.forEach((q, i) => out.push({ odd: Shared.only(S, i), key: `b:${id}:${k}:${i}`, s: { type: 'bin', id, k, i }, level, icon: 'bin', name: N[i], meta: `${q[3]} × ${q[4]}${T[i] ? `, ${T[i].replace(' high', '')}` : ''}`, chip: Paint.color(Project.item(id).state.paint, 'bins', Things.find(q[6], 'color') ? 'body<' + Things.find(q[6], 'color') : 'body', G.state.bed) })); };
  const cab = id => {
    const f = Project.facts(id), st = f.st, own = Project.isOwn(Project.item(id).state), key = `c:${id}`, color = (k, w) => Paint.color(st.paint, k, w, st.bed), o = isOpen(key, true); if (own) { const l = f.get('own_drawer_things') || []; out.push({ key, s: { type: 'cab', id }, level: 2, icon: 'own', name: Project.call(id), blank: !Project.item(id).name, meta: l.length ? count(l.length, 'bin', 'bins') : 'empty', kids: true, open: o, drag: 'cab' }); if (!o) return; bins(id, 0, l, 3); if (now.id === id) add(`b:${id}`, 3, 'Add a bin', 'bin', { type: 'cab', id }); return; }
    const D = Drawers.list(f.get), big = !Rules.prints(f.get, st.bed); /* (saved like that by an older page: desk.js says more) */ out.push({ key, s: { type: 'cab', id }, level: 2, icon: 'cab', name: Project.call(id), blank: !Project.item(id).name, no: Where.no(id), meta: `${Project.item(id).name && Where.no(id) ? `${Where.no(id)}, ` : ''}${big ? 'too big to print' : count(D.length, 'drawer', 'drawers')}`, chip: color('cabinet_side_left', 'body') || color('cabinet_top', 'body'), kids: true, open: o, drag: 'cab' }); if (!o) return;
    if (now.id === id && designing()) add(`d:${id}`, 3, 'Add a drawer', 'drawer', { type: 'cab', id });
    const S = Shared.drawers(D, st.paint, st.bed, { drawer_slides: f.get('drawer_slides'), handle_style: f.get('handle_style'), label_holder: f.get('label_holder') });
    for (let k = D.length - 1; k >= 0; k--) { const d = D[k], dk = `d:${id}:${k}`, takes = Drawers.grid(d), has = d.things.length > 0, here = now.id === id && now.k === k && (now.type === 'drawer' && !now.ks || now.type === 'bin'), oo = isOpen(dk, few) || here && !(open[dk] === false); out.push({ key: dk, s: { type: 'drawer', id, k }, level: 3, icon: d.bottom === 'dividers' ? 'dividers' : d.lane ? 'lanes' : 'drawer', name: nameOfDrawer(d, k, D.length), blank: !d.text, meta: [Where.no(id, k), inside(d, f.get)].filter(Boolean).join(', '), chip: color(Paint.front(k), 'body'), kids: has, open: has && oo, drag: 'drawer', odd: Shared.only(S, k) }); if (has && oo) bins(id, k, d.things, 4); if (takes && here && designing() && (oo || !has)) add(`b:${id}:${k}`, 4, 'Add a bin', 'bin', { type: 'drawer', id, k }); }
    if (Tree.under && Tree.under(id)) out.push({ key: `f:${id}`, s: { type: 'base', id }, level: 3, icon: 'base', name: 'Floor base', meta: '', chip: color('floor_base', 'body') });      // (what it stands on: only in the print view)
  };
  P.cols.forEach(c => c.slice().reverse().forEach(cab)); P.own.forEach(cab); if (designing()) add('c', 2, 'Add a cabinet', 'cab', { type: 'project' }); return out;
}
const picked = (l, s = now) => !l.add && (l.key === keyOf(s) || !!s.ks && l.s.type === 'drawer' && l.s.id === s.id && s.ks.includes(l.s.k) || !!s.is && l.s.type === 'bin' && l.s.id === s.id && (l.s.k || 0) === (s.k || 0) && s.is.includes(l.s.i));

// ---------------------------------------------------------------- drawing them
function row(l) {
  const r = make('div', l.add ? 'tadd' : 'trow'); r.dataset.key = l.key; r.tabIndex = -1; r.setAttribute('role', 'treeitem');
  if (!l.add) { const f = make('button', 'tfold'); f.type = 'button'; f.tabIndex = -1; f.innerHTML = svg(ICONS.fold); f.setAttribute('aria-hidden', 'true'); r.append(f); }
  const i = make('span', 'ticon'), c = make('i', 'tchip'), n = make('span', 'tname'), m = make('span', 'tmeta'), w = make('span', 'tw'); w.append(n, m); r.append(i, c, w); if (!l.add) { const o = make('i', 'odd'); o.hidden = true; r.append(o); }      // (tw: the count goes away before the name is cut)
 
  if (!l.add) { const g = make('span', 'tgrip'), b = make('button', 'tmore'); g.innerHTML = svg(ICONS.grip); g.setAttribute('aria-hidden', 'true'); b.type = 'button'; b.tabIndex = -1; b.innerHTML = svg(ICONS.more); b.setAttribute('aria-label', 'More'); r.append(b, g); }
  return r;
}
function fill(r, l) {
  r.l = l; { const kind = { project: 'project', cab: 'cabinet', drawer: 'drawer', bin: 'bin', base: 'floor base' }[l.s.type]; if (l.s.type === 'base') r.querySelector('.tmore').style.setProperty('display', 'none', 'important'); r.setAttribute('aria-label', [l.name, l.add || l.name.toLowerCase().includes(kind) || l.icon === 'own' ? '' : kind, l.meta, l.odd && l.odd.length ? Shared.say(l.odd) : ''].filter(Boolean).join(', ')); } r.setAttribute('aria-level', l.level); r.style.setProperty('--in', l.level - 1); const [i, c, n, m] = ['ticon', 'tchip', 'tname', 'tmeta'].map(k => r.querySelector('.' + k)), on = picked(l);
  if (i.dataset.i !== l.icon) { i.dataset.i = l.icon; i.innerHTML = svg(ICONS[l.icon]); } c.hidden = !l.chip; if (l.chip) c.style.background = l.chip; if (editing !== r) { if (n.textContent !== l.name) n.textContent = l.name; } n.classList.toggle('blank', !!l.blank); { const [a, ...b] = l.meta.split(/ (?=[a-z])/); m.replaceChildren(a, ...(b.length ? [make('span', '', ' ' + b.join(' '))] : [])); }
  { const k = !l.add && Tree.mark ? Tree.mark(l.s) : ''; if ((r.dataset.mark || '') !== k) { if (k) r.dataset.mark = k; else delete r.dataset.mark; } if (k) { m.replaceChildren(make('span', 'tmark', Tree.word && Tree.word(l.s, k) || { done: 'Printed', part: 'Partly', now: 'Printing', next: 'Next', built: 'Built' }[k])); r.setAttribute('aria-label', `${r.getAttribute('aria-label')}, ${m.textContent}`); } }      // (what the pages Print and Instructions say about it: Tree.mark, Tree.word. printroom.js, howpage.js)
  if (l.add) return; { const o = r.querySelector('.odd'); o.hidden = !(l.odd && l.odd.length); o.title = o.hidden ? '' : Shared.say(l.odd); } const f = r.querySelector('.tfold'); f.style.visibility = l.kids ? '' : 'hidden'; if (l.kids) r.setAttribute('aria-expanded', String(l.open)); else r.removeAttribute('aria-expanded');
  r.classList.toggle('sel', on); r.classList.toggle('within', !on && (now.type !== 'project') && (l.key === `c:${now.id}` || now.type === 'bin' && l.key === `d:${now.id}:${now.k}`)); r.setAttribute('aria-selected', String(on)); r.querySelector('.tgrip').hidden = !l.drag && l.s.type !== 'bin' || !on; r.title = l.name.length > 18 ? l.name : '';
}
function draw(s = now, how = {}) {
  const had = !editing && box.contains(document.activeElement); now = s; L = lines(); const keep = new Set(L.map(l => l.key)); for (const [k, r] of rows) if (!keep.has(k)) { r.remove(); rows.delete(k); }
  let at = null; for (const l of L) { let r = rows.get(l.key); if (!r) { r = row(l); rows.set(l.key, r); } fill(r, l); const next = at ? at.nextSibling : box.firstChild; if (next !== r) box.insertBefore(r, next); at = r; }
  const main = rows.get(keyOf(now)) || rows.get('p'); for (const r of rows.values()) r.tabIndex = r === main ? 0 : -1; if (!how.still && main) near(main);
  if (had && main && document.activeElement === document.body) main.focus({ preventScroll: true });      // (the row with the keyboard's focus is gone: it goes on at what is selected)
}
const near = r => { const p = box.getBoundingClientRect(), b = r.getBoundingClientRect(), d = b.top < p.top + 30 ? b.top - p.top - 30 : b.bottom > p.bottom - 44 ? b.bottom - p.bottom + 44 : 0; if (d) box.scrollTop += d; };

// ---------------------------------------------------------------- the mouse, the finger, the keyboard
const rowAt = e => { const r = e.target.closest('.trow,.tadd'); return r && box.contains(r) ? r : null; };
let dragged = false, holding = false;
box.addEventListener('click', e => {
  const r = rowAt(e); if (!r || editing === r && !e.target.closest('.tfold') || dragged) { dragged = false; return; } const l = r.l;
  if (e.target.closest('.tfold') && l.kids) { setOpen(l.key, !l.open); draw(now, { still: true }); return; }
  if (l.add) { on.act('add ' + l.add, l.s, r); return; } if (e.target.closest('.tmore')) { on.select(l.s, { quiet: true }); on.act('menu', l.s, rows.get(l.key).querySelector('.tmore')); return; }
  const c = r.querySelector('.tchip'), q = c && !c.hidden && c.getBoundingClientRect(); if (q && e.detail && Math.abs(e.clientX - q.x - q.width / 2) < 13 && !e.metaKey && !e.ctrlKey && !e.shiftKey) { on.select(l.s, {}); on.act('colors', l.s); return; }      // (its color: straight to the colors)
  on.select(l.s, { more: e.metaKey || e.ctrlKey, to: e.shiftKey });
});
box.addEventListener('dblclick', e => { const r = rowAt(e); if (r && !r.l.add && !e.target.closest('.tfold,.tmore')) rename(r.l.s); });
box.addEventListener('contextmenu', e => { const r = rowAt(e); if (!designing() || !r || r.l.add) return; e.preventDefault(); if (r.l.s.type === 'base') return; if (holding || document.body.classList.contains('dragging')) return; on.select(r.l.s, { quiet: true }); const m = r.querySelector('.tmore'); on.act('menu', r.l.s, m && m.offsetParent ? m : r); });
box.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const r = rowAt(e); on.hover(r && !r.l.add && !picked(r.l) && r.l.s.type !== 'project' ? r.l.s : null); }); box.addEventListener('pointerleave', () => on.hover(null));
box.addEventListener('keydown', e => {
  const r = rowAt(e); if (!r || editing) return; const l = r.l, V1 = [...box.children], i = V1.indexOf(r), go = q => { if (!q) return; q.focus({ preventScroll: true }); near(q); if (!q.l.add) on.select(q.l.s, { to: e.shiftKey, keys: true }); }, cmd = e.metaKey || e.ctrlKey;
  if (e.altKey && ['ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); on.act(e.key === 'ArrowUp' ? 'up' : 'down', l.s); return; } if (cmd && e.key.toLowerCase() === 'd') { e.preventDefault(); if (!l.add) on.act('copy', l.s); return; } if (cmd || e.altKey) return;
  const f = { ArrowDown: () => go(V1[i + 1]), ArrowUp: () => go(V1[i - 1]), Home: () => go(V1[0]), End: () => go(V1.filter(x => !x.l.add).pop()), ArrowRight: () => { if (l.kids && !l.open) { setOpen(l.key, true); draw(now, { still: true }); } else if (l.kids) go(V1[i + 1]); }, ArrowLeft: () => { if (l.kids && l.open) { setOpen(l.key, false); draw(now, { still: true }); } else go(V1.slice(0, i).reverse().find(x => !x.l.add && x.l.level < l.level)); },
    Enter: () => l.add ? on.act('add ' + l.add, l.s, r) : on.act('settings', l.s), ' ': () => l.add ? on.act('add ' + l.add, l.s, r) : on.select(l.s, {}), F2: () => { if (!l.add) rename(l.s); }, Delete: () => { if (!l.add) on.act('rm', l.s); }, Backspace: () => { if (!l.add) on.act('rm', l.s); }, ContextMenu: () => { if (!l.add) on.act('menu', l.s, r.querySelector('.tmore')); } }[e.key === 'F10' && e.shiftKey ? 'ContextMenu' : e.key];
  if (f) { e.preventDefault(); e.stopPropagation(); f(); }
});
function rename(s) {
  const r = rows.get(keyOf(s)); if (!r || s.type === 'base') return; if (s.type === 'bin') { on.act('words', s); return; } const n = r.querySelector('.tname'), l = r.l, i = make('input'); i.type = 'text'; i.maxLength = 60; i.value = l.blank ? '' : l.name; i.placeholder = l.name; i.setAttribute('aria-label', `Name of ${l.name}`); i.autocomplete = 'off'; i.enterKeyHint = 'done';
  editing = r; n.replaceChildren(i); r.classList.add('editing'); i.focus(); i.select(); let done = false;
  const end = ok => { if (done) return; done = true; editing = null; const v = i.value; n.textContent = l.name; r.classList.remove('editing'); if (ok) on.act('name', s, v); draw(now, { still: true }); const q = rows.get(keyOf(now)); if (q && document.activeElement === document.body) q.focus({ preventScroll: true }); };
  i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); end(e.key === 'Enter'); const q = rows.get(keyOf(now)); if (q) q.focus({ preventScroll: true }); } }); i.addEventListener('blur', () => end(true)); i.addEventListener('dblclick', e => e.stopPropagation());
}

// ---------------------------------------------------------------- dragging: a line shows where it goes. A drawer between drawers or onto a cabinet, a bin onto a drawer; a cabinet onto one of the places in the picture
const mark = make('div'); mark.id = 'tdrop'; mark.hidden = true; document.body.append(mark); const ghost = make('div'); ghost.id = 'tghost'; ghost.hidden = true; document.body.append(ghost);
function placeFor(l, y) {
  const over = [...rows.values()].filter(r => { const b = r.getBoundingClientRect(); return y >= b.top && y < b.bottom; })[0]; if (!over || over.l.add && over.l.add !== 'drawer') return null; const o = over.l;
  if (l.s.type === 'bin') { const to = o.s.type === 'drawer' || o.s.type === 'bin' ? { id: o.s.id, k: o.s.k ?? 0 } : o.s.type === 'cab' && Project.isOwn(Project.item(o.s.id).state) ? { id: o.s.id, k: 0 } : null; if (!to || to.id === l.s.id && to.k === l.s.k || !Project.takes(to.id, to.k)) return null; const r = rows.get(`d:${to.id}:${to.k}`) || rows.get(`c:${to.id}`); return { to, on: r }; }
  if (o.s.type === 'project' || Project.isOwn(Project.item(o.s.id).state)) return null; const n = Drawers.list(Project.facts(o.s.id).get).length;
  if (o.s.type === 'cab') return { to: { id: o.s.id, at: n }, line: (over.nextSibling || over).getBoundingClientRect().top, on: l.s.id === o.s.id ? null : over };       // (on the cabinet itself: on top)
  // (an unfolded drawer is one thing together with its bins: the line goes above the drawer or below its last bin, for nothing lands in between)
  const head = rows.get(`d:${o.s.id}:${o.s.k}`) || over; let tail = head; for (let n = tail.nextSibling; n && n.l && n.l.level > head.l.level && n.l.s.k === o.s.k; n = n.nextSibling) tail = n;
  const p = box.getBoundingClientRect(), y0 = head.getBoundingClientRect().top, y1 = tail.getBoundingClientRect().bottom, under = y > (y0 + y1) / 2; return { to: { id: o.s.id, at: under ? o.s.k : o.s.k + 1 }, line: under ? Math.min(y1, p.bottom - 1) : Math.max(y0, p.top + 1) };
}
box.addEventListener('pointerdown', e => {
  const r = rowAt(e); if (!r || r.l.add || e.button || !e.isPrimary || editing || e.target.closest('.tfold,.tmore,input')) return; const grip = e.target.closest('.tgrip'), l = r.l; if (!l.drag && l.s.type !== 'bin') return;
  // a finger scrolls the list. Held still for a moment it takes the thing along; let go again without moving, it opens the menu
  const hold = e.pointerType !== 'mouse' && !grip; let held = !hold, moved = false; const timer = hold ? setTimeout(() => { held = true; if (l.drag === 'cab' && !Workspace.wide) { end({ type: 'cancel' }); menu(); return; } lift(); go(last); if (navigator.vibrate) navigator.vibrate(10); }, 380) : 0, menu = () => { dragged = true; setTimeout(() => { dragged = false; }, 350); on.select(l.s, { quiet: true }); const q = rows.get(l.key); const m = q && q.querySelector('.tmore'); if (q) on.act('menu', l.s, m && m.offsetParent ? m : q); };
  const lift = () => { going = true; holding = hold; document.body.classList.add('dragging'); r.classList.add('lifted'); ghost.textContent = l.name; ghost.hidden = false; if (l.drag === 'cab') on.drop('lift', l.s); };
  const y0 = e.clientY, x0 = e.clientX; let going = false, to = null, raf = 0, last = e; if (grip) e.preventDefault();
  const move = () => { raf = 0; const y = last.clientY, x = last.clientX, p = box.getBoundingClientRect(); if (y < p.top + 34) box.scrollTop -= 8; else if (y > p.bottom - 34) box.scrollTop += 8; if ((y < p.top + 34 || y > p.bottom - 34) && x < p.right) raf = requestAnimationFrame(move);
    ghost.style.transform = `translate(${x + 12}px,${y - 14}px)`; if (l.drag === 'cab') { on.drop('over', { x, y }); return; } for (const q of rows.values()) q.classList.remove('into'); to = x > p.right + 40 ? null : placeFor(l, y); mark.hidden = !to || to.line === undefined || !!to.on; if (!mark.hidden) { mark.style.transform = `translate(${p.left + 34}px,${to.line - 1}px)`; mark.style.width = `${p.width - 44}px`; } if (to && to.on) to.on.classList.add('into'); ghost.classList.toggle('no', !to); };
  const go = ev => { if (ev.pointerId !== e.pointerId) return; last = ev; const far = Math.hypot(ev.clientX - x0, ev.clientY - y0); if (!held) { if (far > 9) end({ type: 'cancel' }); return; } if (far >= 6) moved = true; if (!going) { if (!moved) return; lift(); } if (ev.preventDefault) ev.preventDefault(); if (!raf) raf = requestAnimationFrame(move); };
  const end = ev => { if (ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return; clearTimeout(timer); for (const [t, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) removeEventListener(t, f); removeEventListener('keydown', esc, true); cancelAnimationFrame(raf); if (!going) return; setTimeout(() => { holding = false; }, 60); if (raf && moved && ev.type === 'pointerup') { move(); cancelAnimationFrame(raf); }
    document.body.classList.remove('dragging'); r.classList.remove('lifted'); ghost.hidden = mark.hidden = true; for (const q of rows.values()) q.classList.remove('into'); dragged = ev.type === 'pointerup' && box.contains(ev.target); setTimeout(() => { dragged = false; }, 50); if (!moved) { if (l.drag === 'cab') on.drop('away', { s: l.s }); if (ev.type === 'pointerup') menu(); return; } if (l.drag === 'cab') { on.drop(ev.type === 'pointerup' ? 'land' : 'away', { s: l.s, x: ev.clientX, y: ev.clientY }); return; } if (ev.type === 'pointerup' && to) on.drop(l.s.type, { s: l.s, to: to.to }); };
  const esc = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); end({ type: 'cancel' }); } };
  addEventListener('pointermove', go, { passive: false }); addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('keydown', esc, true);
});
box.addEventListener('touchmove', e => { if (document.body.classList.contains('dragging') && e.cancelable) e.preventDefault(); }, { passive: false });

window.Tree = { near() { const r = rows.get(keyOf(now)); if (r) near(r); }, draw, rename, on, keyOf, ICONS, svg, nameOfDrawer, inside, unfold: s => { setOpen(keyOf(s), true); }, focus() { const r = rows.get(keyOf(now)); if (r) r.focus({ preventScroll: true }); }, get lines() { return L; }, el: s => rows.get(keyOf(s)) };
}
