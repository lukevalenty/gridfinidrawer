// A project: one or more cabinets that stand together, and drawers one has already (bins only). The workspace for large screens shows and changes it (workspace.js, tree.js, stage.js).
// The page itself (app.js) still knows one design, window.gfd.state: that is the ACTIVE member of the project. The others wait here as saved states, written the way My designs and arrangements
// are, and change places with it when somebody selects one of them (activate). So every setting, picture and file goes on working as before, for the one that is active.
//   P = { v: 1, id, name, at, items: [{ id, no, name, who, state, from, at }], cols: [[id, ...]], own: [id], active: id, plugs }
//   guest: { mine, made }: the design was made for the printer `made`, and not all of it fits the person's own one, `mine`. It stays as it came until they tap Make it fit (or pick a printer).
//   cols: the cabinets as they stand, columns from left to right, each from the bottom up (as in an arrangement, sets.js). own: drawers one has already.
// UNDO is app.js's own list. A change of the project goes in as a step with { id: 'project', before }; every other step knows the cabinet it belongs to (hooks.at, hooks.step).
// LINKS are those of today: one cabinet is a design (#d-), several are an arrangement (#s-). Nothing new is ever written into a link.
// MY PROJECTS. Kept in this browser: gfd-project-v1 is the one on the screen, gfd-projects-v1 are the others ([{ p, at }]). What older versions of this page kept is never moved or written again: a design that was
// saved by itself (gfd-designs-v1, designs.js) and an arrangement (gfd-sets-v1, arrange.js) are projects in the list too (list), and as soon as one is opened and left again, renamed or changed, what is in
// gfd-projects-v1 stands in its place (known by its id: that of the arrangement, or d- and that of the design). So the old stores are also the copy from before.
// A project that this version cannot read is not shown, and stays where it is (odd). gfd-pics-v1: small pictures of them, which can be made again at any time.
'use strict';
{
const G = window.gfd, STORE = 'gfd-project-v1', KEPT = 'gfd-projects-v1', { newId, copy, plain, tidyCab, MOST, nth, told } = Sets, S = Sets(() => G.design, () => window.Looks, () => G.params);
const J = JSON.stringify, recall = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } }, heard = [];
let P = null, kept = [], odd = [], seen = null, wrote = null, room1 = true;                        // seen: { key, set, board } of the last look at how they stand together
const isOwn = st => !!((st || {}).params || {}).only_bins, item = (id, p = P) => p.items.find(i => i.id === id), active = () => item(P.active), many = () => !!P && P.items.length > 1;
const cabs = (p = P) => p.cols.flat(), free = p => { let n = 1; while (p.items.some(i => i.no === n && !isOwn(i.state))) n++; return n; };
const fresh = (state, name = '') => { const id = newId(); return { v: 1, id: newId(), name: '', at: Date.now(), items: [{ id, no: 1, name, who: '', state, from: '', at: 0 }], cols: isOwn(state) ? [] : [[id]], own: isOwn(state) ? [id] : [], active: id }; };
// from storage: only what makes sense
function tidy(p) {
  if (!p || typeof p !== 'object' || !Array.isArray(p.items) || !p.items.every(Sets.goodCab)) return null;
  const items = p.items.slice(0, MOST.cabs).map((i, n) => ({ ...tidyCab(i), name: plain(i.name), no: Number.isInteger(i.no) && i.no > 0 ? i.no : n + 1 })), ids = new Set(items.map(i => i.id)), used = new Set();
  const take = l => (Array.isArray(l) ? l : []).filter(id => ids.has(id) && !used.has(id) && used.add(id)), of = id => items.find(i => i.id === id);
  const cols = (Array.isArray(p.cols) ? p.cols : []).map(c => take(c).filter(id => !isOwn(of(id).state) || used.delete(id) && false)).filter(c => c.length), own = take(p.own).filter(id => isOwn(of(id).state) || used.delete(id) && false);
  for (const i of items) if (!used.has(i.id)) { if (isOwn(i.state)) own.push(i.id); else cols.push([i.id]); }
  if (!items.length) return null;
  return { v: 1, id: typeof p.id === 'string' && /^[\w-]{1,60}$/.test(p.id) ? p.id : newId(), name: plain(p.name), at: Number(p.at) || 0, items, cols, own, active: ids.has(p.active) ? p.active : items[0].id, ...(p.plugs === true ? { plugs: true } : {}), ...(p.guest && Fit.know(p.guest.mine) && Fit.know(p.guest.made) ? { guest: { mine: p.guest.mine, made: p.guest.made } } : {}) };
}
// null too for one that a newer version of this page has made: it is not touched (odd)
const mineOf = p => { const t = tidy(p); return t && t.items.every(i => !(Number(i.state.v) > Design.V)) ? t : null; };
const raw = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
function keep() {
  if (meeting) return;
  // (another tab has another project on the screen, and wrote it to the same place: that one goes to the others first)
  const was = raw(STORE); if (wrote !== null && was !== null && was !== wrote) { const r = recall(STORE), o = mineOf(r); if (o ? o.id !== P.id : r && Array.isArray(r.items) && r.items.length) { if (o) takeIn(o); else { odd.push({ p: r, at: Date.now() }); store(); } } }
  const now = J(P), ok = () => G.store(STORE, now), kept1 = ok() || lessPics() && ok(); if (kept1) wrote = now;
  // (the cabinet on the screen has a place of its own, app.js, and a page that opens takes it from there: only with both is the change kept)
  if (kept1 && G.wrote) saidFull = 0; else if (Date.now() - saidFull > 60000 && (many() || P.name || !G.example())) { saidFull = Date.now(); setTimeout(() => UI.tell('This browser has no room to keep what you change, so it is gone when you close the page.', false, ['Save to a file', () => Desk.toFile(P.id)]), 60); }
}
let saidFull = 0;          // when that was said: once a minute, as long as it is so
// the small pictures of the projects can be made again: they go before anything else is lost. true: there were some
const lessPics = G.hooks.room = () => { try { const had = localStorage.getItem('gfd-pics-v1') !== null; localStorage.removeItem('gfd-pics-v1'); return had; } catch (_) { return false; } };
// what another tab has on the screen, as one of the others here
function takeIn(o) { const k = entry(o.id); if (k && J(k.p) === J(o)) return; kept = [{ p: o, at: o.at || Date.now() }, ...kept.filter(k => k.p.id !== o.id)]; store(); for (const f of heard) f('list'); }
// Two tabs, or two windows. The same project in both: what was changed in the other one comes here as one step for Undo, so this one never writes an older state over it. Another project there:
// the list here has it as it is now. A page that slept (a phone) hears nothing of it, so it also looks when it is seen again
let meeting = false;
function meet() {
  const s = raw(STORE); if (!P || meeting || G.exporting || s === null || s === wrote) return; let o = mineOf(recall(STORE)); if (!o || older(o)) return;
  if (o.id !== P.id) { const k = entry(o.id); if (k) takeIn(o); o = (heldIn(raw(KEPT)).find(k => k && k.p && k.p.id === P.id && Number(k.at) > P.at) || {}).p; o = o && mineOf(o); if (!o) return; } else wrote = s;
  sync(); if (J({ ...o, at: 0, active: '' }) === J({ ...P, at: 0, active: '' })) return;
  // (it is not written again: that would only come back as something new)
  const before = { p: copy(P) }; meeting = true; try { P = o; const a = active(); say('swap'); G.open({ ...a.state, name: a.name }, { id: 'project', before }, a.state.chosen ? a.state.bed : undefined, true); } finally { meeting = false; }
}
// the active one is always what the page has. A cabinet can become a drawer one has already, and the other way round (Home): then its place changes too
function sync() {
  const a = active(), st = S.bare(G.state); if (!a) return; if (P.at && (a.name !== G.state.name || J(a.state) !== J(st))) P.at = Date.now(); a.state = st; a.name = G.state.name;
  if (isOwn(st) !== P.own.includes(a.id)) { P.cols = P.cols.map(c => c.filter(x => x !== a.id)).filter(c => c.length); P.own = P.own.filter(x => x !== a.id); if (isOwn(st)) P.own.push(a.id); else P.cols.push([a.id]); }
  // (a printer belongs to the person, not to a cabinet. Another one: every cabinet changes with it as the one on the screen does, and one Undo brings all of them back)
  for (const i of P.items) if (i !== a && (i.state.bed !== st.bed || i.state.chosen !== st.chosen)) { const was = i.state, [now, n] = was.bed !== st.bed ? fitted(was, st.bed) : [was, []]; if (now !== was) moved.push([i.id, was, n]); i.state = { ...now, bed: st.bed, chosen: st.chosen }; }
}
let moved = [];          // the others that got another printer with the last change: [id, what it was, what had to change in words]
// a cabinet as this printer can make it, what was changed for that in words, and whether its own printer would not have needed it (sets.js: brought)
function fitted(st, bed, how) { const { state: s, changes: l, more } = S.brought(st, bed, how); return [inTheme(s), [...new Set(l.map(c => c.t))], more]; }
// (the plain colors of a theme follow the size of the cabinet: theming.js. The one on the screen has that with every change)
function inTheme(s) { if (!s.paint || !s.paint.theme || !window.Theming || !Theming.lib) return s; try { const paint = copy(s.paint); return Theming.settle(paint, S.facts({ state: s }).get) ? { ...s, paint } : s; } catch (e) { reportError(e); return s; } }
// ---- the person's own printer. A design that came for another one, and does not fit theirs, is shown as it was made: nothing is taken from it before they say so
const held = () => !!(P && P.guest) && G.state.bed === P.guest.made, mine = () => held() ? P.guest.mine : G.state.chosen ? G.state.bed : '', room = b => { const B = Fit.BEDS[b]; return B ? (B.w || 0) * (B.d || 0) : 0; };
// one printer for all of p: the person's (my) if everything fits it, else one that it was made for, else any that can make it. sure: they have picked my themselves. Returns the cabinets that had to change after all: [id, words]
// mend: it comes from somebody else (a link): what the rules of today ask for is changed. One's own stays as it was saved
function settle(p, my, sure = true, mend = false) {
  const all = b => p.items.map(i => fitted(i.state, b, { opens: true, mend })), ok = l => !l.some(x => x[2]), put = (l, bed, chosen) => l.forEach(([st], n) => { p.items[n].state = { ...st, bed, chosen }; }), some = p.items.some(i => i.state.chosen !== false && Fit.know(i.state.bed)), big = (a, b) => room(b) - room(a); delete p.guest;
  const l = my && all(my), told = n => p.items.map((i, k) => [i.id, n[k][1]]).filter(x => x[1].length); if (l && ok(l)) { put(l, my, sure); return told(l); }
  // (a design whose maker chose no printer says none: then the one it is read with)
  const beds = [...new Set(p.items.map(i => i.state.bed || (S.read(i.state) || {}).bed))].filter(Fit.know).sort(big), made = [...beds, ...Object.keys(Fit.BEDS).filter(b => !beds.includes(b)).sort(big)].find(b => ok(all(b))), to = made || my || beds[0]; if (!to) return [];
  const n = all(to); put(n, to, my && sure ? true : some); if (made && my && sure) p.guest = { mine: my, made }; return told(n);
}
// what would have to change for the person's printer, in words. d: a design, or a project that is not open yet; without: the one on the screen
function misfits(d) {
  const my = mine(); if (!my || !d && !held()) return []; const items = d ? d.items || [{ state: d }] : P.items, names = items.length > 1;
  return items.flatMap(i => { const [, n, more] = fitted(i.state, my, d && { opens: true }), l = more ? n : []; return !names ? l : l.length ? [`${d ? i.name || `Cabinet ${i.no}` : call(i.id)}: ${l.join(', ')}`] : []; });
}
const fitMine = () => { const my = mine(), l = []; return held() && change(q => { for (const i of q.items) { const [s, n] = fitted(i.state, my); i.state = { ...s, bed: my, chosen: true }; if (n.length) l.push([i.id, n]); } delete q.guest; }, () => `${many() ? 'All of it fits' : 'It fits'} your ${Rules.nameOf(my)} now${l.length ? many() ? '. ' + changes(l) : `: ${short(l[0][1])}.` : '.'}`); };
// a design from a link, a file or My designs takes the place of the one on the screen. op: from hooks.keep. asMade: for its own printer, whatever fits (printed instructions)
function receive(d, op, asMade) {
  // (the code on the back of a cabinet says its number: it is on all its parts)
  const { cabinet_number: no, ...params } = d.params || {}; d = { ...d, params }; const my = mine(), p = { items: [{ state: S.bare(G.design.read(d)) }] }; if (!op) { sync(); op = { id: 'project', before: { p: copy(P) }, after: {} }; }
  if (P.id === op.before.p.id) P = fresh(S.bare(G.state));      // (it takes the place of an untouched example: what is printed of that one is not printed of this one)
  if (asMade) { const st = p.items[0].state; if (my && st.chosen && st.bed !== my) p.guest = { mine: my, made: st.bed }; } else settle(p, my, true, true);
  if (p.guest) P.guest = p.guest; else delete P.guest; if (!many()) active().no = Number.isInteger(no) && no > 0 ? no : 1;
  const st = p.items[0].state; G.open(p.guest ? { ...d, bed: st.bed, chosen: true } : d, op, st.chosen ? st.bed : undefined);
}
document.getElementById('xbed').addEventListener('change', () => { if (P && P.guest && held()) { delete P.guest; keep(); say('printer'); } });      // (they say themselves that they have that one)
// ---- what had to change, for the message: l: [[id, words], ...]. Every drawer that goes is named, whatever else there is to say; of the smaller things only the first ones
const drawersGo = t => /\(without /.test(t), short = n => { const a = [...n.filter(drawersGo), ...n.filter(t => !drawersGo(t))], rest = a.length - 3; return a.length > 4 ? `${a.slice(0, 3).join(', ')} and ${rest} smaller things` : a.join(', '); };
const changes = l => { const same = l.length > 1 && l.every(x => J(x[1]) === J(l[0][1])), by = [...l].sort((a, b) => b[1].some(drawersGo) - a[1].some(drawersGo)), n = l.length, go = by.filter(x => x[1].some(drawersGo)).length; return same ? `${n > 3 ? 'Each of them' : Sets.listed(l.map(x => call(x[0])))}: ${short(l[0][1])}.` : `${by.slice(0, Math.max(go, 3)).map(x => `${call(x[0])}: ${short(x[1])}`).join('. ')}.`; };
const were = l => { const n = l.length, how = G.state.chosen ? 'to fit your printer' : `so that ${n > 1 ? 'they' : 'it'} can be printed`; return n > 1 ? `${n} cabinets were changed ${how}. ${changes(l)}` : `${call(l[0][0])} was changed ${how}: ${short(l[0][1])}.`; };
// Another printer, in a project of several: it was one step, and one Undo takes all of it back. own: what the cabinet on the screen had to change (app.js), so that one message names everything
function tellMoved() {
  const l = moved; moved = []; if (!l.length) return; const before = copy(P), own = [...new Set(G.fitted)]; for (const [id, st] of l) { const i = item(id, before); if (i) i.state = st; } const said = [[P.active, own], ...l.map(x => [x[0], x[2]])].filter(x => x[1].length && item(x[0]));
  setTimeout(() => { if (!G.canRedo) G.also({ id: 'project', before: { p: before } }); if (said.some(x => x[0] !== P.active)) UI.more(were(said), true); });      // (after an Undo there is nothing to add: what it brings back is whole, and Redo stays)
}
// what another printer would change in the others, for the question before it is chosen (app.js: wouldChange)
G.hooks.who = () => call(P.active); G.hooks.would = (k, big) => many() && k !== G.state.bed ? P.items.filter(i => i.id !== P.active).flatMap(i => { const l = S.brought(i.state, k).changes.filter(c => big.includes(c.k)); return l.length ? [`${call(i.id)}: ${[...new Set(l.map(c => c.t))].join(', ')}`] : []; }) : [];
const say = (what) => { if (what === 'swap' && window.UI) UI.aim(undefined, true); for (const f of heard) f(what); };      // (another cabinet: no drawer of the one before stays picked)

// ---------------------------------------------------------------- one after the other: which is active, and one step back
function activate(id) { if (id === P.active || !item(id)) return false; sync(); P.active = id; const a = item(id); say('swap'); G.swap({ ...a.state, name: a.name }); return true; }
// f changes a copy of the project; false: nothing happens. text: said with an Undo beside it
function change(f, text) {
  sync(); const before = { p: copy(P) }, q = copy(P); if (f(q) === false) return false;
  if (new Set([...q.items.map(i => i.state.bed), ...(q.guest ? [G.state.bed] : [])]).size > 1) settle(q, mine() || G.state.bed, G.state.chosen);      // (something came from another printer)
  q.at = Date.now(); P = q; const a = active(), op = { id: 'project', before };
  if (J(a.state) !== J(S.bare(G.state)) || a.name !== G.state.name) { say('swap'); G.open({ ...a.state, name: a.name }, op, a.state.chosen ? a.state.bed : undefined, J(a.state) === J((item(a.id, before.p) || {}).state)); } else G.save(null, op);
  if (text) UI.tell(typeof text === 'function' ? text() : text, true); return true;
}
{
  const design = G.hooks.design, first = G.hooks.keep;
  G.hooks.at = () => P ? P.active : undefined; G.hooks.of = () => P ? `${P.id} ${P.active}` : undefined;
  G.hooks.step = e => { if (e.op && e.op.id === 'project') { sync(); e.op.after = { ...(e.op.after || {}), p: copy(P) }; if (e.s !== J(G.state)) say('swap'); } else if (e.at && P && e.at !== P.active) activate(e.at); };
  G.hooks.design = (id, d) => { if (id !== 'project') { design(id, d); return; } P = copy(d.p); if (d.put) put(d.put); if (d.more) design(...d.more); };
  // an example takes the place of an example: another project, with nothing printed
  G.hooks.anew = () => { if (!P) return null; sync(); const before = { p: copy(P) }, guest = held() && P.guest; P = fresh(S.bare(G.state)); if (guest) P.guest = guest; return { id: 'project', before, after: {} }; };
  // something else takes the place of all of it: it is one of the others then. Not an example nobody has changed, and not a copy of what is there already
  G.hooks.keep = () => {
    if (!P) return first();
    sync(); const before = { p: copy(P) }, had = entry(P.id), one = !many() && !P.name; if (one && !had && !inUse() && (G.example() || twin())) return null;
    const name = nameOf(P), e = { p: { ...copy(P), ...(P.name || P.items.length === 1 && P.items[0].name ? {} : { name }) }, at: P.at || Date.now() }, more = Designs.mirror ? Designs.mirror(e.p, name) : null; before.put = put({ [P.id]: e }); if (!room1) setTimeout(noRoom, 60, P.id);
    snap(P.id); const guest = held() && P.guest; P = fresh(S.bare(G.state)); if (guest) P.guest = guest; return { id: 'project', before: { ...before, ...(more ? { more: [more.id, more.before] } : {}) }, after: { name, put: { [e.p.id]: copy(e) }, ...(more ? { more: [more.id, more.after] } : {}) } };
  };
}
// the others: written, and read back. Without room for all of it the pictures go first
function store() {
  // (another tab has written since, and this one has not heard of it: what is new there stays)
  const now = raw(KEPT); if (now !== null && now !== last1) { const had = new Set(idsOf(last1)), mine = new Set(kept.map(k => k.p.id)); for (const k of heldIn(now)) { const p = k && mineOf(k.p); if (p && !had.has(p.id) && !mine.has(p.id) && !(P && p.id === P.id)) kept.push({ p, at: Number(k.at) || 0 }); } }
  const s = J([...kept.map(({ p, at }) => ({ p, at })), ...odd]), ok = () => G.store(KEPT, s) && raw(KEPT) === s; room1 = ok(); if (!room1) { try { localStorage.removeItem('gfd-pics-v1'); } catch (_) { /* nothing is kept here */ } room1 = ok(); } if (room1) last1 = s; return room1;
}
let last1 = null; const heldIn = s => { try { const l = JSON.parse(s); return Array.isArray(l) ? l : []; } catch (_) { return []; } }, idsOf = s => heldIn(s).map(k => k && k.p && k.p.id);
// ---- an older design: its parts do not fit today's (sharecode.js: DESIGNS). Such a project stays in the list as it is, for spare parts (spare.js); what is on the screen is always of today
const older = p => !!p && p.items.some(i => ShareCode.madeWith(i.state) < ShareCode.NOW), today = st => ShareCode.madeWith(st) < ShareCode.NOW ? S.bare(G.design.read(st)) : st, renew = p => { for (const i of p.items) i.state = today(i.state); return p; };
const entry = id => kept.find(k => k.p.id === id) || null;
// l: { id: what is kept of it now, or null: nothing }. Returns the same for how it was, for Undo
function put(l) { const was = {}; if (raw(BEFORE) !== null) { const g = new Set(recall('gfd-projects-gone') || []); for (const [id, e] of Object.entries(l)) if (e) g.delete(id); else g.add(id); G.store('gfd-projects-gone', J([...g])); } for (const [id, e] of Object.entries(l)) { was[id] = copy(entry(id)); kept = kept.filter(k => k.p.id !== id); if (e) kept.unshift({ p: copy(e.p), at: e.at }); } store(); return was; }
const read = () => { last1 = raw(KEPT); const l = recall(KEPT); kept = []; odd = []; for (const k of Array.isArray(l) ? l : []) { const p = k && mineOf(k.p); if (p) kept.push({ p, at: Number(k.at) || 0 }); else if (k) odd.push(k); } };
addEventListener('storage', e => { if (e.key === KEPT && P) { read(); for (const f of heard) f('list'); } if (e.key === KEPT || e.key === STORE) meet(); });
addEventListener('pageshow', meet); addEventListener('focus', meet); document.addEventListener('visibilitychange', () => { if (!document.hidden) meet(); });
// small pictures of them, taken when one leaves a project, or looks at the list. Only for the eye: the first thing to go when there is no room
const PICS = 'gfd-pics-v1', pics = () => { const o = recall(PICS); return o && typeof o === 'object' ? o : {}; }, goodPic = s => typeof s === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(s) ? s : '';
function snap(id = P.id) { if (!window.Stage || room1 === false) return ''; const s = goodPic(Stage.photo(208, 156)); if (!s) return ''; const o = pics(); if (o[id] === s) return s; delete o[id]; o[id] = s; const l = Object.entries(o); try { localStorage.setItem(PICS, J(Object.fromEntries(l.slice(-80)))); } catch (_) { try { localStorage.setItem(PICS, J(Object.fromEntries(l.slice(-10)))); } catch (_) { /* no room: no picture */ } } return s; }
// (a large one of what is on the screen, for its card)
const photo = (w, h) => window.Stage ? goodPic(Stage.photo(w, h)) : '';
const picOf = x => goodPic(pics()[x.id]) || goodPic(x.pic);
function noRoom(id) { UI.tell('This browser has no room to keep one more project. Save it to a file, or it is gone when you close the page.', true, ['Save to a file', () => Desk.toFile(id)]); }
// is something of it printed, or planned by hand? Then it is more than its settings
const inUse = () => !!window.Printed && Printed.all.some(r => r.projects.includes(P.id) && r.plates.some(x => x.state !== 'planned'));
// the same single cabinet, by the same name and with the same pictures and theme, is there already (a code leaves pictures out, and what of a theme is private. c: colors that follow from the rest: theming.js)
const painted = st => { const { art, theme } = (S.read(st) || {}).paint || {}; return J([art || 0, theme || 0], (k, v) => k === 'c' && v && typeof v === 'object' ? undefined : v); };
function twin() { const a = active(), c = S.codeOf(a), q = painted(a.state); return list().some(x => x.p && x.p.items.length === 1 && (x.p.name || x.p.items[0].name) === a.name && S.codeOf(x.p.items[0]) === c && painted(x.p.items[0].state) === q); }

// ---------------------------------------------------------------- names, and how they stand
const title = () => P.name || 'My project';
// in the list of projects: its own name, or that of the only thing in it, or one that no other has
function nameOf(p) { if (p.name) return p.name; if (p.items.length === 1 && p.items[0].name) return p.items[0].name; const used = new Set(list().filter(x => x.id !== p.id).map(x => x.name)); let n = 'My project', i = 2; while (used.has(n)) n = `My project ${i++}`; return n; }
function call(id) { const i = item(id); if (!i) return ''; if (i.name) return i.name; if (isOwn(i.state)) { const n = P.own.filter(x => !item(x).name).indexOf(id); return P.own.length > 1 && n ? `My drawer ${n + 1}` : 'My drawer'; } return `Cabinet ${i.no}`; }
// outside, with the handles: as deep as the deepest cabinet in it
const size = () => { const [w, d, h] = Project.board().size; return [w, Math.max(d, ...P.cols.flat().map(id => Rules.outside(facts(id).get)[1])), h]; };
const spot = id => { for (let c = 0; c < P.cols.length; c++) { const r = P.cols[c].indexOf(id); if (r >= 0) return [c, r]; } return null; };
const facts = id => S.facts(item(id));
// the floor base under all of it: '', 'low' or 'high'. Of several cabinets the bottom row has one, whichever of them asked for it. standing(id): the settings of a cabinet with what is really under it
const base = () => { if (cabs().length > 1) return board().base || ''; const v = cabs().length ? facts(cabs()[0]).get('floor_base') : ''; return Drawers.BASES[v] ? v : ''; };
const standing = id => { const get = facts(id).get, at = spot(id); if (!at || cabs().length < 2) return get; const v = at[1] ? 'none' : base() || 'none'; return n => n === 'floor_base' ? v : get(n); };
// as an arrangement: every cabinet by itself (merge: those that are alike share one entry, as links have them)
// all: the drawers one has already too, each as a stack of its own behind the cabinets (a project sorts them out again: tidy)
function asSet(merge, all, p = P, numbers) {
  // (a cabinet keeps its number, which is on its parts, also where the link is opened. Usually its place says it already)
  const usual = p.cols.flat().every((id, n) => item(id, p).no === n + 1), numbered = i => usual || !numbers || p.own.includes(i.id) ? i.state : { ...i.state, params: { ...i.state.params, cabinet_number: i.no } };
  const list = [], cols = [...p.cols, ...(all ? p.own.map(id => [id]) : [])].map(c => c.map(id => { const i = item(id, p), c1 = { id: i.id, name: merge ? i.name : call(id), who: i.who, state: numbered(i), from: i.from, at: i.at }; if (merge) { const n = list.findIndex(x => Sets.sameCab(x, c1)); if (n >= 0) return n; } list.push(c1); return list.length - 1; }));
  return { v: 1, id: p.id, name: p.name, at: p.at, cabs: list, cols, ...(p.plugs ? { plugs: true } : {}) };
}
function look() { sync(); const key = J([P.cols, P.cols.flat().map(id => [item(id).state, item(id).name])]); if (!seen || seen.key !== key) { const set = asSet(); seen = { key, set, board: P.cols.length ? S.board(set) : { issues: [], keys: {}, from: {}, joints: [], place: [], size: [0, 0, 0], base: '' } }; } return seen; }
// the same places, other settings: what Make them fit and Make them match give back
const adopt = (n, more, text) => change(q => { q.cols.forEach((c, x) => c.forEach((id, y) => { item(id, q).state = copy(n.cabs[n.cols[x][y]].state); })); if (more) Object.assign(q, more); }, text);
const board = () => look().board;
function fitAll() { const { set, board } = look(); return S.fitAll(set, board); }
const fixBy = f => S.altered(look().set, S.byFix(f)), offers = () => S.offers(look().set, null), lookAll = () => S.lookAll(look().set, null).set, altered = changes => S.altered(look().set, changes);
const stand = v => adopt(S.altered(look().set, [[P.cols.flatMap((c, x) => c.map((_, y) => [x, y])), c => S.withParams(c, { floor_base: v, ...(v === 'none' ? {} : { feet: true }) })]]));
// places a cabinet can go: { g: { col, row, fresh }, text }. id: one that is moved. The person always chooses
function places(id) {
  const out = [], at = id && spot(id), alone = at && P.cols[at[0]].length === 1, no = g => at && (g.fresh ? alone && (g.col === at[0] || g.col === at[0] + 1) : g.col === at[0] && (g.row === at[1] || g.row === at[1] + 1));
  const put = (g, text) => { if (!no(g)) out.push({ g, text }); };
  if (P.cols.length < MOST.cols || alone) { put({ col: 0, row: 0, fresh: true }, P.cols.length > 1 ? 'On the far left' : 'On the left'); }
  P.cols.forEach((c, col) => {
    if (c.length < MOST.high) for (let r = c.length; r >= 0; r--) { if (r === c.length) put({ col, row: r }, `On top of ${call(c[r - 1])}`); else if (!r) put({ col, row: 0, low: true }, `Under ${call(c[0])}`); else put({ col, row: r, low: true }, `Between ${call(c[r - 1])} and ${call(c[r])}`); }
    if (col < P.cols.length - 1 && (P.cols.length < MOST.cols || alone)) put({ col: col + 1, row: 0, fresh: true, low: true }, `Between the ${nth(col + 1)} and the ${nth(col + 2)} stack`);
  });
  if (P.cols.length < MOST.cols || alone) put({ col: P.cols.length, row: 0, fresh: true }, P.cols.length > 1 ? 'On the far right' : 'On the right');
  return out;
}
// does it go together with its neighbors there?
function fitsAt(state, g, id) {
  if (g.fresh) return true; const get = S.facts({ state }).get, bad = l => l.some(i => i.level === 'bad'), c = P.cols[g.col], at = id && spot(id); let l = g.row - 1, u = g.row; if (at && at[0] === g.col) { if (at[1] === l) l--; if (at[1] === u) u++; }
  return !(c[l] && bad(Together.on(get, facts(c[l]).get))) && !(c[u] && bad(Together.on(facts(c[u]).get, get)));
}
const putIn = (q, id, g) => { if (g.fresh) q.cols.splice(g.col, 0, [id]); else q.cols[g.col].splice(g.row, 0, id); };

// ---------------------------------------------------------------- adding, copying, taking out
const NEWER = ' It has today’s design: its parts do not fit the old one.';      // (an older cabinet that somebody adds to this project)
const full = p => p.items.length >= MOST.cabs ? `A project holds up to ${MOST.cabs} cabinets.` : '';
// c: { name, who, state, from }; g: its place (null: the very first). It is the active one then
function add(c, g, text) {
  const no = full(P); if (no) { UI.tell(no); return null; } const id = newId(); if (!g && P.cols.length && !isOwn(c.state)) return null;
  change(q => { q.items.push({ id, no: free(q), name: plain(c.name), who: plain(c.who).slice(0, 40), state: { ...copy(today(c.state)), chosen: c.state.bed === G.state.bed ? G.state.chosen : !!c.state.chosen }, from: c.from || '', at: Date.now() }); if (isOwn(c.state)) q.own.push(id); else if (g) putIn(q, id, g); else q.cols.push([id]); q.active = id; }, ShareCode.madeWith(c.state) < ShareCode.NOW ? () => `${typeof text === 'function' ? text() : text || `${call(id)} is there now.`}${NEWER}` : text || (() => `${call(id)} is there now.`));
  return id;
}
// a new cabinet: as large as this one, in its colors, the same drawers without names and bins. A cabinet to copy: the active one, else the first
function like(id) {
  const i = item(id) && !isOwn(item(id).state) ? item(id) : item(cabs()[0]); if (!i) return blank(); const f = S.facts(i), L = Drawers.list(f.get).map(d => ({ ...d, text: '', things: [], waiting: undefined, bottom: d.bottom === 'things' ? 'gridfinity' : d.bottom }));
  return { ...i.state, shelf: 0, params: { ...S.bare(G.design.read({ ...i.state, params: { ...f.st.params, ...Drawers.save(L, f.get) } })).params } };
}
const blank = () => { const st = S.bare(G.state), { only_bins, ...p } = st.params; for (const k of Object.keys(p)) if (/^own_drawer/.test(k)) delete p[k]; return { ...st, params: p }; };
const ownDrawer = () => { const st = S.bare(G.state); return { ...st, shelf: 0, params: { only_bins: true, ...(st.params.bin_label_style ? { bin_label_style: st.params.bin_label_style } : {}) } }; };
function remove(ids) {
  ids = ids.filter(id => item(id)); if (!ids.length) return false; if (ids.length >= P.items.length) { UI.tell('A project needs one cabinet or drawer.'); return false; }
  const name = call(ids[0]), order = [...cabs(), ...P.own], at = order.indexOf(ids[0]);
  return change(q => { q.items = q.items.filter(i => !ids.includes(i.id)); q.cols = q.cols.map(c => c.filter(x => !ids.includes(x))).filter(c => c.length); q.own = q.own.filter(x => !ids.includes(x)); if (ids.includes(q.active)) q.active = order.slice(at).find(x => !ids.includes(x)) || order.filter(x => !ids.includes(x)).pop(); }, `${name} is gone.`);
}
// g: the place it goes to, counted before it is taken away
function move(id, g) {
  const at = spot(id); if (!at) return false; const [c, r] = at, alone = P.cols[c].length === 1;
  if (!g.fresh && g.col === c && (g.row === r || g.row === r + 1) || g.fresh && alone && (g.col === c || g.col === c + 1)) return false;
  if (!g.fresh && g.col !== c && P.cols[g.col].length >= MOST.high || g.fresh && !alone && P.cols.length >= MOST.cols) { UI.tell('There is no room there.'); return false; }
  return change(q => { q.cols[c][r] = ''; putIn(q, id, g); q.cols = q.cols.map(x => x.filter(Boolean)).filter(x => x.length); }, () => `${call(id)} stands ${where(id)} now.`);
}
const where = id => { const [c, r] = spot(id), s = P.cols, n = s[c].length; return [s.length > 1 ? c === 0 ? 'on the left' : c === s.length - 1 ? 'on the right' : `in the ${nth(c + 1)} stack` : '', n > 1 ? r === 0 ? 'at the bottom' : r === n - 1 ? 'on top' : `${nth(r + 1)} from below` : ''].filter(Boolean).join(', ') || 'alone'; };
// settings of one cabinet for the others that have something else: how many could take them ({ n, go }). None that would no longer go together or be too big
function others(names, id = P.active) {
  sync(); const get = facts(id).get, want = Object.fromEntries(names.map(n => [n, get(n)])), { set, board } = look(), bad = b => b.issues.filter(i => i.level === 'bad').length, cells = P.cols.flatMap((c, x) => c.map((o, y) => [o, x, y])).filter(([o]) => o !== id && names.some(n => J(facts(o).get(n)) !== J(want[n])));
  if (!cells.length) return null; const n = S.altered(set, [[cells.map(c => c.slice(1)), c => S.withParams(c, want)]]); if (bad(S.board(n)) > bad(board) || cells.some(([, x, y]) => { const c = n.cabs[n.cols[x][y]], f = S.facts(c); return !Rules.prints(f.get, f.st.bed); })) return null;
  return { n: cells.length, go: text => adopt(n, null, text) };
}
function rename(id, name) {
  name = plain(name); if (!id) { if (name !== P.name) change(q => { q.name = name; }); return; } if (id === P.active) { if (name !== G.state.name) { G.state.name = name; G.save(null); } return; } if (item(id).name !== name) change(q => { item(id, q).name = name; });
}

// ---------------------------------------------------------------- drawers and bins that go to another cabinet
const withL = (c, L, from, more) => { const f = S.facts(c), n = S.withParams(c, Drawers.save(L, f.get)); if (from) n.state = { ...n.state, paint: Paint.moveFronts(n.state.paint || {}, from) }; if (more) more(n); return n.state; };
const sizeOf = f => [f.get('grid_width'), f.get('grid_depth')];
// drawers ks of cabinet a go into cabinet b, the lowest to place at. copy: they also stay. Returns their first new place, or -1
function moveDrawers(a, ks, b, at, leave) {
  sync(); const A = facts(a), B = facts(b), LA = Drawers.list(A.get), LB = Drawers.list(B.get), D = ks.map(k => LA[k]), [w, d] = sizeOf(B), no = t => { UI.tell(t); return -1; };
  if (!leave && LA.length <= ks.length) return no(`${call(a)} needs at least one drawer.`); if (LB.length + ks.length > Drawers.MOST) return no(`${Drawers.MOST} drawers is the most.`);
  const big = D.find(x => x.things.some(q => q[1] + q[3] > w || q[2] + q[4] > d)); if (big) return no(`The bins in ${big.text || 'this drawer'} need more room: ${call(b)} is ${w} wide and ${d} deep.`);
  const other = sizeOf(A).join() !== [w, d].join(), N = D.map(x => ({ ...x, layout: other ? [] : x.layout })); let L = [...LB.slice(0, at), ...N, ...LB.slice(at)], from = [...LB.map((_, k) => k).slice(0, at), ...N.map(() => undefined), ...LB.map((_, k) => k).slice(at)], mark = L.map((_, k) => k >= at && k < at + N.length ? k - at : -1);
  const o = Drawers.order(L); L = o.map(k => L[k]); from = o.map(k => from[k]); mark = o.map(k => mark[k]);
  const thin = Drawers.thin(L), NE = Drawers.NEEDS; if (thin && (d < NE.depth || w < NE.width || w > NE.most)) return no(`Thin drawers need a cabinet with a depth of ${NE.depth} or more and a width of ${NE.width} to ${NE.most}.`);
  const pa = item(a).state.paint || {}, colors = ks.map(k => Paint.ofDrawer(pa, k));
  let sb = withL(item(b), L, from, n => { const q = { ...(n.state.paint.piece || {}) }; mark.forEach((m, k) => { if (m >= 0) for (const [p, v] of Object.entries(colors[m])) q[Paint.each(p, k)] = v; }); n.state = { ...n.state, paint: { ...n.state.paint, piece: q } }; if (thin) n.state = S.withParams(n, { covered_drawers: true }).state; });
  const f = S.facts({ state: sb }); if (!f || !Rules.prints(f.get, f.st.bed)) return no(`${call(b)} would be too tall for your printer with it.`);
  const rest = LA.filter((_, k) => !ks.includes(k)), to = mark.indexOf(0), name = ks.length > 1 ? `${ks.length} drawers` : D[0].text || 'The drawer';
  // (what stays there has to be a cabinet that can be built, also while nobody looks at it: only thin or low drawers can be too low for its joints)
  let sa = leave ? null : withL(item(a), rest, LA.map((_, k) => k).filter(k => !ks.includes(k))), left = []; if (sa) { const due = S.brought(item(a).state, '', { mend: true }).changes.map(c => c.k), r = S.brought(sa, '', { mend: true }); if (r.changes.some(c => !due.includes(c.k))) { sa = r.state; left = [...new Set(r.changes.map(c => c.t))]; } }      // (due: what was so before is said beside that cabinet, desk.js)
  change(q => { if (sa) item(a, q).state = sa; item(b, q).state = sb; q.active = b; }, `${name} ${ks.length > 1 ? 'are' : 'is'} in ${call(b)} now.${left.length ? ` ${call(a)} was changed so that it can be built: ${left.join(', ')}.` : ''}`); return to;
}
// bin i of drawer k in member a goes to drawer k2 of member b (own drawers have only drawer 0). Returns its number there, or -1
// several bins of one drawer to another: all of them, or none. -> their new numbers, or null
// (a drawer without squares takes none)
const takes = (id, k) => { if (isOwn(item(id).state)) return true; const d = Drawers.list(facts(id).get)[k]; return !!d && Drawers.grid(d); }, noSquares = () => UI.tell('Bins need a Gridfinity bottom.');
function moveBins(a, k, is, b, k2, leave) {
  sync(); if (!takes(b, k2)) { noSquares(); return null; } const own = id => isOwn(item(id).state), get = id => facts(id).get, list = (id, n) => own(id) ? get(id)('own_drawer_things') : Drawers.list(get(id))[n].things, R = Things.drawer(get(b), k2, own(b) ? null : Drawers.list(get(b))[k2]);
  const from = list(a, k), there = list(b, k2).slice(), n = there.length; if (n + is.length > Things.MANY) { UI.tell(`${Things.MANY} bins is the most in one drawer.`); return null; } for (const i of is) { const s = Things.spot(from[i], there, R.W, R.D); if (!s) { UI.tell('There is no room there for all of them.'); return null; } there.push(s); }
  const set = (st, n, l) => { if (isOwn(st)) return S.withParams({ state: st }, { own_drawer_things: l }).state; const c = { state: st }, L = Drawers.list(S.facts(c).get), d = L[n]; L[n] = { ...d, things: l, ...(!l.length && d.bottom === 'things' ? { bottom: 'gridfinity' } : {}) }; return withL(c, L); };
  change(p => { if (!leave) item(a, p).state = set(item(a, p).state, k, from.filter((_, j) => !is.includes(j))); item(b, p).state = set(item(b, p).state, k2, there); p.active = b; }, `${is.length > 1 ? `${is.length} bins are` : `${BinsUI.name(from[is[0]])} is`} in ${own(b) ? call(b) : Drawers.list(get(b))[k2].text || 'the other drawer'} now.`);
  return is.map((_, j) => n + j);
}
// is there room for them? (asked by the hand that holds them over another drawer: grips.js)
function roomFor(a, k, is, b, k2) {
  if (!takes(b, k2)) return false;
  const own = id => isOwn(item(id).state), get = id => facts(id).get, list = (id, n) => own(id) ? get(id)('own_drawer_things') : Drawers.list(get(id))[n].things, R = Things.drawer(get(b), k2, own(b) ? null : Drawers.list(get(b))[k2]), from = list(a, k), there = list(b, k2).slice();
  return is.every(i => { const s = Things.spot(from[i], there, R.W, R.D); if (s) there.push(s); return !!s; });
}
function moveBin(a, k, i, b, k2, leave) {
  sync(); if (!takes(b, k2)) { noSquares(); return -1; } const own = id => isOwn(item(id).state), get = id => facts(id).get, list = (id, n) => own(id) ? get(id)('own_drawer_things') : Drawers.list(get(id))[n].things, room = (id, n) => Things.drawer(get(id), n, own(id) ? null : Drawers.list(get(id))[n]);
  const q = list(a, k)[i], R = room(b, k2), there = list(b, k2); if (!q) return -1; if (there.length >= Things.MANY) { UI.tell(`${Things.MANY} bins is the most in one drawer.`); return -1; } const s = Things.spot(q, there, R.W, R.D); if (!s) { UI.tell(`There is no room for it: it needs ${q[3]} × ${q[4]} squares.`); return -1; }
  const set = (id, n, l) => { const c = item(id); if (own(id)) return S.withParams(c, { own_drawer_things: l }).state; const L = Drawers.list(get(id)); L[n] = { ...L[n], things: l }; if (!l.length && L[n].bottom === 'things') L[n].bottom = 'gridfinity'; return withL(c, L); };
  const rest = list(a, k).filter((_, j) => j !== i), name = BinsUI.name(q);
  change(p => { if (a === b) { const L = Drawers.list(get(a)); if (!leave) L[k] = { ...L[k], things: rest, bottom: !rest.length && L[k].bottom === 'things' ? 'gridfinity' : L[k].bottom }; L[k2] = { ...L[k2], things: [...there, s] }; item(a, p).state = withL(item(a), L); } else { if (!leave) item(a, p).state = set(a, k, rest); item(b, p).state = set(b, k2, [...there, s]); } p.active = b; }, `${name} is in ${own(b) ? call(b) : Drawers.list(get(b))[k2].text || 'the other drawer'} now.`);
  return there.length;
}

// ---------------------------------------------------------------- other projects, links, and the print plan
const sets1 = new WeakMap(), fromSet = s => { const k = sets1.get(s); if (k && k.at === s.at) return copy(k.p); const p = setAs(s); sets1.set(s, { at: s.at, p }); return copy(p); }, setAs = s => { const items = [], cols = s.cols.map(c => c.map(i => { const x = s.cabs[i], id = newId(), st = copy(x.state), no = (st.params || {}).cabinet_number; if (st.params) delete st.params.cabinet_number; items.push({ id, no: Number.isInteger(no) && no > 0 ? no : items.length + 1, name: x.name === 'Cabinet' ? '' : x.name, who: x.who || '', state: st, from: x.from || '', at: 0 }); return id; })); return tidy({ id: s.id, name: s.name, items, cols, own: [], active: items[0].id, plugs: s.plugs }); };
// now: a project of an older design becomes a new one of today. Without it the person is asked first (spare.js), and the answer opens it
// link: it comes from somebody else
function open(p, now, link) {
  p = tidy(copy(p)); if (!p) return false; if (older(p)) { if (!now) { Spare.older({ p, fresh: () => open(p, true, link) }); return false; } renew(p); p.id = newId(); } sync(); if (p.id === P.id) p.id = newId(); const op = G.hooks.keep() || { id: 'project', before: { p: copy(P) }, after: {} }, my = mine(), small = settle(p, my, true, !!(now || link)); P = p; const a = active(); say('swap');
  G.open({ ...a.state, name: a.name }, op, a.state.chosen ? a.state.bed : undefined, !now && !link); return small.length ? were(small) : true;
}
const openSet = s => { const p = fromSet(s); for (const c of s.cabs) Arrange.remember(c); return open(p, false, true); };
// a design that was saved by itself: a project with one cabinet, or with one drawer one has already
const known1 = new WeakMap(), idOf = d => ('d-' + d.id).slice(0, 60), fromDesign = d => { if (known1.has(d)) return known1.get(d); const p = design1(d); known1.set(d, p); return p; }, design1 = d => { const id = ('i-' + d.id).slice(0, 60); return Designs.read(d.state) ? tidy({ id: idOf(d), name: '', at: d.at, items: [{ id, no: 1, name: d.name, who: d.who, state: d.state, from: '', at: d.at }], cols: [[id]], own: [id], active: id }) : null; };
// all projects but the one on the screen, the last one changed first: { id, name, at, p, pic }. p null: made with a newer version of this page
function list() {
  const has = new Set([P.id, ...kept.map(k => k.p.id)]), out = kept.map(k => ({ id: k.p.id, name: k.p.name || k.p.items.length === 1 && k.p.items[0].name || '', at: k.at, p: k.p }));
  for (const s of Arrange.sets) if (s.cols.length && !has.has(s.id)) { const p = fromSet(s); if (p) p.name = p.name || 'My cabinets'; out.push({ id: s.id, name: s.name || 'My cabinets', at: s.at, p }); }
  for (const d of Designs.list) { const id = idOf(d), k = entry(id) || entry(d.id), here = [id, d.id].includes(P.id); if (!here && !k) out.push({ id, name: d.name, at: d.at, p: fromDesign(d), pic: d.pic }); else if (Designs.newer && Designs.newer(d, here ? P : k.p)) out.push({ id: `${id}-${d.at}`.slice(-60), name: d.name, at: d.at, p: fromDesign(d), pic: d.pic, d: d.id }); }
  odd.forEach((k, i) => out.push({ id: `odd${i}`, name: plain(k.p && typeof k.p.name === 'string' ? k.p.name : '') || 'A project', at: Number(k.at) || 0, p: null, odd: true }));
  return out.filter(x => x.id !== P.id).sort((a, b) => b.at - a.at);
}
const byId = id => { if (id === P.id) { sync(); return { id, name: nameOf(P), at: P.at, p: P }; } return list().find(x => x.id === id) || null; }, step1 = (put1, text, more) => { const was = { p: copy(P), put: put(put1) }; if (!room1) { put(was.put); UI.tell('This browser has no room for that. Remove a project you no longer need, or save one to a file first.'); return false; } G.save(null, { id: 'project', before: { ...was, ...(more ? { more: [more.id, more.before] } : {}) }, after: { put: copy(put1), ...(more ? { more: [more.id, more.after] } : {}) } }); if (text) UI.tell(text, true); return true; };
// a second one
function copyOut(id = P.id) { const x = byId(id); if (!x || !x.p) return; const used = new Set([nameOf(P), ...list().map(y => y.name)]), base = `${x.name || 'My project'} copy`.slice(0, 56); let name = base, i = 2; while (used.has(name)) name = `${base} ${i++}`; const p = { ...copy(x.p), id: newId(), name, at: Date.now() }, s = picOf(x); if (s) { const o = pics(); o[p.id] = s; try { localStorage.setItem(PICS, J(o)); } catch (_) { /* no room: no picture */ } } if (step1({ [p.id]: { p, at: p.at } }, `The copy is there: ${name}.`)) return p.id; }
function renameOf(id, name) { name = plain(name); if (id === P.id) { rename(null, name); return; } const x = byId(id); if (name && x && x.p && name !== x.name) step1({ [id]: { p: { ...copy(x.p), name }, at: x.at } }, `It is called ${name} now.`); }
// out of the list, with Undo. What an older version of this page has kept of it goes too
function forget(id) {
  const x = byId(id); if (!x || x.odd || id === P.id) return false; const old = Arrange.sets.find(s => s.id === id), d = Designs.list.find(d => x.d === d.id || idOf(d) === id || d.id === id); if (old && x.p) { if (!put({ [id]: { p: x.p, at: x.at } }) || !room1) return false; Arrange.forget(id); }      // (an arrangement comes back as a project)
  return step1({ [id]: null }, `${x.name || 'The project'} is removed.`, d ? Designs.change(d.id, null) : null);
}
// all cabinets of another project beside those that are here, as they stand there. left: on the left
function addAll(p, left) {
  sync(); p = tidy(copy(p)); if (!p) return false; const was = older(p); renew(p); if (P.items.length + p.items.length > MOST.cabs) { UI.tell(`A project holds up to ${MOST.cabs} cabinets.`); return false; } if (P.cols.length + p.cols.length > MOST.cols) { UI.tell(`There is room for ${MOST.cols} stacks side by side. That would be ${P.cols.length + p.cols.length}.`); return false; }
  const to = new Map(p.items.map(i => [i.id, newId()])), id = x => to.get(x), n = p.items.length;
  return change(q => { for (const i of p.items) q.items.push({ ...i, id: id(i.id), no: free(q), at: Date.now(), state: { ...i.state, chosen: i.state.bed === G.state.bed ? G.state.chosen : !!i.state.chosen } }); const c = p.cols.map(c => c.map(id)); q.cols = left ? [...c, ...q.cols] : [...q.cols, ...c]; q.own = [...q.own, ...p.own.map(id)]; q.active = id(p.cols.flat()[0] || p.items[0].id); if (p.plugs) q.plugs = true; }, () => (n > 1 ? `${n} are added.` : `${call(P.active)} is added.`) + (was ? n > 1 ? NEWER.replace('It has', 'They have').replace('its', 'their').replace('the old one', 'the old ones') : NEWER : ''));
}
const whole = () => P.cols.length + P.own.length <= MOST.cols && P.items.length <= MOST.designs;      // (a link has room for that many)
const link = (p = P) => { const all = p.cols.length + p.own.length <= MOST.cols && p.items.length <= MOST.designs; return `${Host.address}#s-${S.encode(asSet(true, all, p, true))}`; };
function job() {
  const own = P.own.map(id => ({ id, name: call(id), state: { ...item(id).state, name: call(id) }, qty: 1, cabs: [id] })); if (!P.cols.length) return own.length ? { id: P.id, name: title(), items: own, extras: [] } : null; const s = asSet(true), b = board(), K = b.keys || {}, flat = s.cols.flat(), f = i => S.facts(s.cabs[i]), noBase = st => { const { floor_base, ...params } = st.params; return { ...st, params }; };
  const names = s.cabs.map((c, i) => c.name || (() => { const ids = P.cols.flat().filter((_, n) => flat[n] === i); return call(ids[0]); })()), items = s.cabs.map((c, i) => ({ id: c.id, name: names[i], state: { ...noBase(f(i).st), name: names[i] }, qty: flat.filter(x => x === i).length, cabs: P.cols.flat().filter((_, n) => flat[n] === i) }));
  const extras = ['sbs_key', 'sbs_tall_key', ...(P.plugs ? ['sbs_plug'] : [])].filter(k => K[k]).map(part => { const [c, r] = b.from[part] || [0, 0]; return { part, qty: K[part], id: items[s.cols[c][r]].id }; });
  if (b.base) s.cabs.forEach((c, i) => { const n = s.cols.filter(x => x[0] === i).length, get = f(i).get, over = { floor_base: b.base }; if (n) for (const e of Plater.basePlan({ ...over, feet: get('feet'), feet_style: get('feet_style') }, '')) extras.push({ part: e.part, qty: n * e.qty, id: items[i].id, over }); });
  // (the code on the back opens the cabinet with its number, so two that are alike have backs of their own)
  const coded = items.flatMap((i, n) => { const get = f(n).get, no = id => item(id).no; if (get('back_code') !== 'code') return [i]; return i.cabs.map((id, k) => ({ ...i, id: k ? id : i.id, name: k ? call(id) : i.name, qty: 1, cabs: [id], state: { ...i.state, ...(k ? { name: call(id) } : {}), no: no(id) } })); });
  return { id: P.id, name: title(), items: [...coded, ...own.filter(o => o.state.params.own_drawer_things && o.state.params.own_drawer_things.length)], extras };
}

// ---------------------------------------------------------------- start: before the page says that it is ready
// What the version before this one had written is kept beside it until what this one writes has been read back at the next start (gfd-projects-before). If that cannot be read, the copy is taken
const BEFORE = 'gfd-projects-before';
function guard() {
  const copy1 = raw(BEFORE), now = raw(KEPT), fine = s => { try { return Array.isArray(JSON.parse(s)); } catch (_) { return false; } };
  try {
    if (copy1 === null) { if (!localStorage.getItem('gfd-projects-form') && (now || raw(STORE))) localStorage.setItem(BEFORE, J({ kept: now, here: raw(STORE) })); localStorage.setItem('gfd-projects-form', '2'); return; }
    const o = JSON.parse(copy1); if (o.kept && !(now && fine(now))) { localStorage.setItem(KEPT, o.kept); return; }
    const ids = s => { try { return (JSON.parse(s) || []).map(k => k && k.p && k.p.id); } catch (_) { return []; } }, there = new Set([...ids(now), ...((recall('gfd-projects-gone')) || []), (recall(STORE) || {}).id]);
    const lost = (o.kept && fine(o.kept) ? JSON.parse(o.kept) : []).filter(k => k && k.p && !there.has(k.p.id)); if (lost.length) { localStorage.setItem(KEPT, J([...JSON.parse(now || '[]'), ...lost])); return; }
    localStorage.removeItem(BEFORE); localStorage.removeItem('gfd-projects-gone');
  } catch (_) { /* no room for a copy: what is there is changed only as a whole, and read back each time (store) */ }
}
function start() {
  guard(); read(); const here = recall(STORE); P = mineOf(here); if (!P && here && typeof here === 'object' && Array.isArray(here.items) && here.items.length) { odd.push({ p: here, at: Date.now() }); store(); }      // (from a newer version: it stays there for that one)
  // (projects without a name had only a number that changed: now they get one for good)
  const no = kept.filter(k => !k.p.name && !(k.p.items.length === 1 && k.p.items[0].name)); if (no.length) { const used = new Set([...kept.map(k => k.p.name), P && P.name]); for (const k of [...no].reverse()) { let n = 'My project', i = 2; while (used.has(n)) n = `My project ${i++}`; used.add(n); k.p.name = n; } store(); }
  if (!P) P = fresh(S.bare(G.state), G.state.name);
  // (there was no room for the project, but for the cabinet that was changed last: it goes to its own place, never over another one)
  const [home, of] = G.camefrom.split(' '), name = G.state.name; if (of && home !== P.id) { takeIn(P); P = fresh(S.bare(G.state), name); }
  else if (of && of !== P.active) { if (item(of)) P.active = of; else { P.items.push({ id: of, no: free(P), name, who: '', state: S.bare(G.state), from: '', at: 0 }); if (isOwn(G.state)) P.own.push(of); else P.cols.push([of]); P.active = of; } }
  // (an older design was on the screen: it goes to the others as it is, and a new one of today takes its place. An example that nobody has touched is simply today's)
  if (older(P)) { const was = copy(P), mineOnly = P.items.length > 1 || P.name || !G.example() || inUse(); renew(P); if (mineOnly) { kept = [{ p: was, at: was.at || Date.now() }, ...kept.filter(k => k.p.id !== was.id)]; store(); P.id = newId(); P.at = Date.now(); before1 = was; } }
  sync(); keep();
}
let before1 = null;
{
  const ready = G.on.ready, changed = G.on.changed;
  // the printer holds more or fewer filaments now: the words on the labels of the other cabinets go along, unless somebody chose them (design.js: WORDS)
  G.hooks.holds = () => { const bed = G.state.bed, w = Fit.holds(bed) < 2 ? 'engraved' : 'raised'; for (const i of P ? P.items : []) if (i.id !== active().id && i.state.bed === bed && !('label_style' in (i.state.params || {}))) i.state = { ...i.state, auto: { ...i.state.auto, label_style: w } }; };
  G.on.ready = () => { start(); ready(); if (before1 && !location.hash) Spare.older({ p: before1, here: true }); };
  G.on.changed = () => { if (P) { sync(); keep(); } changed(); if (P) tellMoved(); };
}
G.hooks.printer = () => mine(); G.hooks.stands = () => P && cabs().length > 1 && !isOwn(G.state) ? standing(P.active) : G.value;
// s: an arrangement or a project of an older design that came in a link or a file, as one of today
const renewed = s => ({ ...s, ...(s.cabs ? { cabs: s.cabs.map(c => ({ ...c, state: today(c.state) })) } : {}), ...(s.p ? { p: renew(copy(s.p)) } : {}) });
window.Project = { photo, takes, older, renewed, numberOf: st => st && st.no || (P && (st === G.state || !many() || !(window.PrintPlan && PrintPlan.kit.J)) ? active().no : 1), get now() { return P; }, get mine() { return mine(); }, get held() { return held(); }, misfits, misfitsOf: s => misfits(fromSet(s)), fitMine, receive, get many() { return many(); }, get title() { return title(); }, S, item, call, size, cabs, facts, spot, where, isOwn, on: f => heard.push(f), sync, activate, change, look, board, asSet, places, fitsAt, fitAll, fixBy, offers, lookAll, altered, adopt, stand, base, standing, add, like, blank, ownDrawer, remove, move, rename, others, moveDrawers, moveBin, moveBins, roomFor,
  told: (t, cells) => told(t, cells, look().set), list, open, openSet, copyOut, forget, renameOf, nameOf, addAll, fromSet, tidy, byId, snap, picOf, get full() { return !room1; }, link, whole, job };
}
