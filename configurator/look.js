// How the chosen thing looks: its theme, pictures and colors. In Design, every thing has a line for it (workspace.js): one button for each of the panels below, always in the same place.
// The panels (palette.js, themes_ui.js, artwork.js) know nothing of each other: here it is settled that only one is open, how one gets out, and for what it counts.
//   Look.opened(name, close, { narrow })   a panel opens: the others close, Design is shown, and body.lookwide gives it a wider column (not with narrow). close(quiet): how it is closed from here
//   Look.closed(name)             it has closed
//   Look.bar(title, close, { xp })   the top of a panel: the one way back, with the name of the chosen thing, and its title. xp: it is experimental
//   Look.follow(f)                f(the chosen thing) now and whenever another one is chosen: { type: 'project' | 'cab' | 'drawer' | 'bin', id, k, ks }. Returns how to stop that
//   Look.close()                  closes what is open. true: something was      Look.on: the name of the open one, or ''
// A new panel needs a button with an id in BUTTONS and these calls, nothing else.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, BUTTONS = ['themesgo', 'artgo', 'colorsgo'], names = new Set(), heard = new Set();
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let on = '', shut = null, coming = false;
// the line in Design: what it looks like now, and the buttons. They are made by their panels, wherever these put them
const row = make('div', 'num dset'), say = make('small'), box = make('div', 'dsetin'); row.id = 'row-look'; say.id = 'looksay'; box.id = 'lookbtns'; box.setAttribute('role', 'group'); box.setAttribute('aria-labelledby', 'h-look');
{ const s = make('span'), b = make('b', '', 'Look'); b.id = 'h-look'; s.append(b, say); row.append(s, box); }
function gather() { for (const id of BUTTONS) { const b = $(id); if (b && b.parentNode !== box) { const at = BUTTONS.slice(BUTTONS.indexOf(id) + 1).map($).find(x => x && x.parentNode === box); box.insertBefore(b, at || null); } } }

const called = () => window.Workspace && Project.now ? Workspace.nameOf(Workspace.sel) : '';
function words() { const t = called(); for (const b of names) { const s = b.querySelector('span'); if (s.textContent !== t) { s.textContent = t; b.setAttribute('aria-label', `Back to ${t}`); } } }
function bar(title, close, o = {}) {
  const t = make('div', 'look-top'), b = make('button', 'wayback'), h = make('h2', '', title), l = make('div', 'look-name'); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span></span>'; b.addEventListener('click', () => close()); h.tabIndex = -1; names.add(b); words();
  l.append(h); if (o.xp) { const x = make('small', 'xp', 'Experimental'); x.title = 'Not test-printed yet. It may need changes.'; l.append(x); } t.append(b, l); return t;
}
function opened(name, close, o = {}) {
  if (on === name) return; const f = shut; on = name; shut = close; if (f) f(true); document.body.classList.add('looking'); document.body.classList.toggle('lookwide', !o.narrow);
  if (UI.tab !== 'Item') { coming = true; try { UI.show('Item'); } finally { coming = false; } } if (window.Sidebar) Sidebar.close(); if (window.Stage) Stage.hover(null); UI.tell(''); words(); tell();
}
function closed(name) { if (on !== name) return; on = ''; shut = null; document.body.classList.remove('looking', 'lookwide'); gather(); }
function close(quiet = true) { if (!on) return false; const f = shut; f(quiet); return true; }
let last = ''; const tell = () => { const s = Workspace.sel; last = JSON.stringify(s); for (const f of heard) f(s); };
const follow = f => { heard.add(f); if (window.Workspace && Project.now) f(Workspace.sel); return () => heard.delete(f); };
// (workspace.js, whenever the panel of a thing is drawn)
function draw() { gather(); words(); if (on && JSON.stringify(Workspace.sel) !== last) tell(); }
// another page: what was open belongs to Design
{ const t = G.on.tab; G.on.tab = n => { t(n); if (n !== 'Item' && !coming) close(); }; }
window.Look = { row, say: t => { if (say.textContent !== t) say.textContent = t; }, draw, bar, opened, closed, close, follow, get on() { return on; } };
}
