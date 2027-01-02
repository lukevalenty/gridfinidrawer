// The page Instructions: what the viewer (instructions_view.js) shows there, and where it stands. It is about what is chosen in the list:
//   the project        in which order its cabinets are built, and how they are joined (with one cabinet: that one)
//   a cabinet          all its steps, its drawers too
//   a drawer           only its own steps, and how it goes into the cabinet. A bin: its drawer
// At the last step one says "It is done". That is kept by hand in printed.js (Printed.build), for the list and the card of the project, and can be taken back.
//   HowPage.show()          brings the page up, for somebody who knows what to show (a link, a step of the print plan, a repair)
//   HowPage.chosen()        shows what is chosen      .first(el, how), .word(how), .above(how), .done(how), .up()   what the viewer asks for
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, V = InstructionsView, box = V.box, main = document.querySelector('main');
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }, button = (cls, text, f) => { const b = make('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, drawers = id => Drawers.list(Project.facts(id).get), isOwn = id => Project.isOwn(Project.item(id).state), cabs = () => Project.now.cols.flat(), here = () => UI.tab === 'How';
let coming = false, told = 0;
// beside the list on a wide screen, in the page of a phone
function form() { const home = window.Workspace && Workspace.wide ? main : $('pane-How'); if (box.parentNode !== home) home.append(box); document.body.classList.toggle('howon', here()); }
function show() { if (!here()) { coming = true; try { UI.show('How'); } finally { coming = false; } } form(); }
// what stands above this: the way back from one of several things to all of them
const above = how => !how || how.k !== undefined || how.blank ? '' : Project.now.items.length > 1 || how.repair || how.design ? Workspace.nameOf(Workspace.sel) : '';
const up = () => chosen();

// ---------------------------------------------------------------- what is chosen
function chosen() {
  if (!here() || !Project.now || !Workspace.on) return; form(); const s = Workspace.sel, one = Project.now.items.length < 2 ? Project.now.items[0].id : null, id = s.type === 'project' ? one : s.id; say('');
  if (!id) { overview(); return; } if (id !== Project.now.active) Project.activate(id);
  if (isOwn(id) || s.type === 'project' || s.type === 'cab') { V.open(); return; } drawer(s.ks ? s.ks[s.ks.length - 1] : s.k);
}
// one drawer: it is made on the table and goes into the cabinet, which stands there already. Its bins are in it from the start
function drawer(k) {
  const id = Project.now.active, L = drawers(id);
  V.open({ k, title: Workspace.nameOf({ type: 'drawer', id, k }), file: `drawer_${Drawers.no(k, L.length)}`, link: Designs.stepsLink(V.asItStands().state), design: () => {
    const g = V.asItStands(), v = Object.fromEntries(G.params.map(p => [p.name, g.value(p.name)])), list = Drawers.list(g.value), S = Steps.cabinet(v, { paint: G.state.paint, bed: G.state.bed }).map(s => ({ ...s, cab: 1 })), is = (...l) => S.filter(s => l.includes(s.kind)), mine = S.filter(s => s.k === k && s.kind === 'bins'), own = S.find(s => s.k === k && s.kind === 'drawer');
    const all = Steps.place([...is('base'), ...is('frame'), ...mine, own]).steps, what = Steps.howto(all, all.find(s => s.kind === 'drawer'), list); return { ...Instructions.only(Instructions.design(g), what), filaments: g.filaments(what.parts) };
  } });
}

// ---------------------------------------------------------------- done, by hand
const things = id => [-1, ...drawers(id).map((_, k) => k)], built = (id, k) => Printed.isBuilt(id, k), all = id => things(id).every(k => built(id, k)), count = id => things(id).filter(k => k >= 0 && built(id, k)).length;
// for which things the steps on the screen stand: null, if for none that can be ticked off
function about(how) { if (!Project.now || how && how.k === undefined) return null; const id = Project.now.active; return isOwn(id) ? null : { id, ks: how ? [how.k] : things(id) }; }
const word = how => { const a = about(how); return a && !a.ks.every(k => built(a.id, k)) ? 'It is done' : ''; };
function done(how) {
  const a = about(how); if (!a) { chosen(); return; } const fresh = a.ks.filter(k => !built(a.id, k)), name = how ? Where.drawerName(a.id, how.k) : Project.call(a.id); if (fresh.length) Printed.build(a.id, fresh);
  // and on: the next drawer of this cabinet from above, else all of it
  const next = how ? drawers(a.id).map((_, k) => k).reverse().find(k => !built(a.id, k)) : undefined; Workspace.select(next !== undefined ? { type: 'drawer', id: a.id, k: next } : Project.now.items.length > 1 ? { type: 'project' } : { type: 'cab', id: a.id }, { stayPage: true, quiet: true }); chosen();
  if (fresh.length) say(`${name} is built.`, () => { Printed.build(a.id, fresh, false); Workspace.select(how ? { type: 'drawer', id: a.id, k: how.k } : { type: 'cab', id: a.id }, { stayPage: true, quiet: true }); chosen(); });
}
function say(text, undo) { const p = $('ht-told'); clearTimeout(told); p.replaceChildren(text); p.hidden = !text; if (!text) return; if (undo) p.append(' ', button('', 'Undo', undo)); told = setTimeout(() => { if (!p.contains(document.activeElement)) say(''); }, 20000); }
// on the first screen of a thing that is built: it says so, and how to take that back
function first(el, how) {
  const a = about(how); if (!a || !a.ks.every(k => built(a.id, k))) return; const p = make('p', 'ht-built'); p.append(make('b', '', 'Built'), button('linkish', 'Not built yet', () => { Printed.build(a.id, a.ks, false); chosen(); })); el.prepend(p);
}

// ---------------------------------------------------------------- several cabinets: in which order
function overview() {
  const el = V.blank(Project.title), M = window.PlaceMap, ol = make('ol', 'ht-order'), go = (n, name, sub, ok, f) => { const li = make('li'), b = button('', undefined, f), t = make('span'), i = make('i', ok ? 'ok' : '', ok ? '✓' : String(n)); i.setAttribute('aria-hidden', 'true'); t.append(make('b', '', name), make('small', '', sub)); b.append(i, t); li.append(b); ol.append(li); };
  cabs().slice().sort((a, b) => Project.item(a).no - Project.item(b).no).forEach((id, n) => { const D = drawers(id).length, c = count(id); go(n + 1, Project.call(id), all(id) ? 'Built' : built(id, -1) || c ? `${built(id, -1) ? 'Cabinet built, ' : ''}${c} of ${many(D, 'drawer')} built` : `The cabinet, then ${many(D, 'drawer')}`, all(id), () => pick({ type: 'cab', id })); });
  if (InstructionsTogether.can()) go(cabs().length + 1, 'Put the cabinets together', 'When all of them are built', false, () => V.together()); for (const id of Project.now.own) go(ol.children.length + 1, Project.call(id), 'Where its bins go', false, () => pick({ type: 'cab', id }));
  el.append(make('p', '', 'In this order. Tap one to see how it goes.'), ol);
  if (M && M.can()) { const c = make('canvas'), b = button('ht-map', undefined, () => M.open(null)), p = make('p', 'ht-mapsay'); b.setAttribute('aria-label', 'The map: where each part goes'); b.append(c); p.append(G.value('assembly_marks') ? `The number on a part tells its place: ${Where.key()}. ` : '', button('linkish', 'Find the place of a part', () => M.open(null))); el.append(b, p); requestAnimationFrame(() => { if (c.isConnected) M.paint(c, { pick: null }); }); }
}
function pick(s) { Workspace.select(s, { stayPage: true, quiet: true }); chosen(); $('ht-title').focus({ preventScroll: true }); }

// ---------------------------------------------------------------- with the list, and the other pages
const mark = s => s.type === 'cab' && !isOwn(s.id) ? all(s.id) ? 'built' : '' : s.type === 'drawer' && built(s.id, s.k) ? 'built' : '';
{ const t = G.on.tab; G.on.tab = n => { t(n); const on = n === 'How'; document.body.classList.toggle('howon', on); if (on) { Tree.mark = mark; form(); if (!coming) chosen(); if (Workspace.on) Tree.draw(undefined, { still: true }); } else { box.close(); if (Tree.mark === mark) { Tree.mark = null; if (Workspace.on) Tree.draw(undefined, { still: true }); } } }; }
{ const s = Tree.on.select, a = Tree.on.act; Tree.on.select = (x, how) => { if (!here()) return s(x, how); if (window.Sidebar && Sidebar.shown) Sidebar.close(); s(x, { ...how, stayPage: true, quiet: true }); chosen(); }; Tree.on.act = (what, x, el) => { if (here() && what !== 'menu') Workspace.select(Workspace.sel, { force: true }); return a(what, x, el); }; }
// (another project while the page is open: an Undo, a link)
{ const c = G.on.changed; let was = ''; G.on.changed = () => { c(); const k = String(Project.now && Project.now.id); if (here() && was && k !== was) chosen(); was = k; }; }
Printed.on(() => { if (here() && Workspace.on) Tree.draw(undefined, { still: true }); });
window.HowPage = { show, chosen, form, first, word, above, done, up, overview, say, get about() { return about(V.how); } };
}
