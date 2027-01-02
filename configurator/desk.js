// What belongs to the whole project and not to one thing in it: getting the print file, sharing, other projects, designs and links that are opened, and the page of a phone for all of it.
//   Desk.print('all' | id, k)   the Print page for the whole project, for one cabinet, or for one of its drawers
//   Desk.join(design)           puts a saved or opened design into the project: the person chooses its place
// The plan for several cabinets is printplan.js's own (PrintPlan.set), links for several are those of an arrangement (#s-, sets.js). Nothing new is written into a link.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, svg = Tree.svg, body = document.body;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, f) => { const b = make('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, cabs = () => Project.now.cols.flat(), several = () => cabs().length > 1;
const words = p => [p.cols.flat().length && many(p.cols.flat().length, 'cabinet'), p.own.length && `${many(p.own.length, 'drawer')} you have`].filter(Boolean).join(', ');

// ---------------------------------------------------------------- the print file: of everything, or of one
let all = true, planned = false, back = false;       // back: "One drawer at a time" or "Several printers" was on, and one drawer alone turned it off for now
const what = make('div'), pickBox = make('select'), whatNote = make('p', 'note'), setup = make('div'), room = make('section'), pane = $('pane-Print'); what.id = 'dk-what'; pickBox.id = 'dk-pick'; setup.id = 'dk-planset'; room.id = 'dk-planroom'; room.hidden = true; room.setAttribute('aria-label', 'Print plan for the whole project');
{ const l = make('label', '', 'What do you want to print?'); l.htmlFor = 'dk-pick'; what.append(l, pickBox, whatNote); pane.prepend(what, setup); $('planroom').before(room); }
// the plan takes the place of the picture as soon as there is a printer to plan for
const roomNow = yes => { const s = yes && PrintPlan.ready; body.classList.toggle('wsplan', s); body.classList.toggle('wsset', yes && !s); room.hidden = !s; };
new MutationObserver(() => { if (planned) roomNow(true); }).observe(setup, { childList: true, subtree: true });
{ const p = G.setPick; G.setPick = x => { p(x); if (UI.tab === 'Print') queueMicrotask(() => plan()); }; }
function plan(n = UI.tab) {
  const yes = n === 'Print' && all && Project.now.items.length > 1, one = !yes && G.pick.mode === 'drawer'; roomNow(yes); what.hidden = Project.now.items.length < 2 && !one; body.classList.toggle('onedrawer', n === 'Print' && one && G.drawers().length > 1);
  if (yes) { PrintPlan.set(Project.job()); if (!planned) { planned = true; PrintPlan.show(true, { setup, plan: room }); } } else if (planned) { planned = false; PrintPlan.show(false); PrintPlan.set(null); } Experimental.notes();
  if (what.hidden || n !== 'Print') return; const o = [...(Project.now.items.length > 1 ? [['all', `The whole project: ${words(Project.now)}`]] : []), ...cabs().concat(Project.now.own).map(id => [id, Project.now.items.length < 2 ? 'The whole cabinet' : `Only ${Project.call(id)}`])], D = Project.isOwn(G.state) ? [] : G.drawers().map((_, k) => [`d${k}`, `Only the drawer ${Tree.nameOfDrawer(G.drawers()[k], k, G.drawers().length)}`]).reverse(), key = JSON.stringify([o, D, Project.now.active]);
  if (pickBox.dataset.key !== key) { pickBox.dataset.key = key; const g = make('optgroup'); g.label = Project.now.items.length < 2 ? 'One drawer' : `One drawer of ${Project.call(Project.now.active)}`; g.append(...D.map(([v, t]) => new Option(t, v))); pickBox.replaceChildren(...o.map(([v, t]) => new Option(t, v)), ...(D.length ? [g] : [])); } pickBox.value = yes ? 'all' : one ? `d${Math.min(G.pick.drawer || 0, D.length - 1)}` : Project.now.active;
  const own = Project.now.own.map(Project.call), bad = yes ? Project.board().issues.filter(i => i.level === 'bad').length : 0; whatNote.replaceChildren(); whatNote.hidden = true;
  if (bad) { whatNote.hidden = false; const b = button('linkish', 'See what to change', () => Workspace.select({ type: 'project' }, { force: true, open: 'project-fits' })); whatNote.className = 'notice'; whatNote.append(own.length ? ' ' : '', 'Some of these cabinets do not go together yet. ', b); } else whatNote.className = 'note';
}
pickBox.addEventListener('change', () => { const v = pickBox.value; if (/^d\d+$/.test(v)) { print(Project.now.active, Number(v.slice(1))); return; } if (back) { back = false; PrintPlan.turn(true); } G.setPick({ mode: 'all' }); all = v === 'all'; if (!all) Project.activate(v); plan(); UI.refresh(); });
{ const t = G.on.tab; G.on.tab = n => { if (n === 'Print') plan(n); t(n); if (n !== 'Print') { plan(n); if (back) { back = false; PrintPlan.turn(true); } G.setPick({ mode: 'all' }); all = true; } }; }
{ const c = G.on.changed; G.on.changed = () => { c(); if (UI.tab === 'Print') plan(); }; }
G.hooks.gets = () => planned ? [...cabs(), ...Project.now.own].map(id => Project.facts(id).get) : null;
// one: a cabinet (its id) or 'all'; k: only this drawer of it
function print(one, k) {
  all = one === 'all'; if (!all && one !== Project.now.active) Project.activate(one); if (UI.tab !== 'Print') UI.show('Print'); else plan();
  if (k !== undefined) { if (PrintPlan.beds.length || PrintPlan.steps) { PrintPlan.turn(false); back = true; } G.setPick({ mode: 'drawer', drawer: k, qty: {} }); UI.refresh(); }
}

// ---------------------------------------------------------------- sharing: several cabinets are one link. What cannot be in it has a link of its own
const more = () => Project.now.items.length > 1;
G.hooks.whole = () => more() ? { name: Project.now.name, title: 'Share this project', label: 'Name of the project', link: Project.link, rename: n => { if (n !== Project.now.name) Project.rename(null, n); } } : null;
const also = make('p', 'note'); also.id = 'dk-also'; $('sh-msg').after(also);
const single = id => { const i = Project.item(id); $('sharebox').close(); Designs.share({ ...i.state, name: Project.call(id) }, i.who); };
new MutationObserver(() => {
  if (!$('sharebox').open) return; const whole = $('sh-title').textContent === 'Share this project', left = whole ? Project.whole() ? [] : Project.now.own : $('sh-title').textContent === 'Share this design' && !more() ? Project.now.items.map(i => i.id).filter(id => id !== Project.now.active) : [];
  also.hidden = !left.length; also.replaceChildren(); if (left.length) also.append(whole ? 'Only the cabinets are in this link. ' : `Only ${Project.call(Project.now.active)} is in this link. `, 'Share on its own: ', ...left.flatMap((id, i) => [i ? ', ' : '', button('linkish', Project.call(id), () => single(id))]));
  if (!$('sh-name').value && !more() && $('sh-title').textContent === 'Share this design') $('sh-name').value = Project.now.items.length < 2 ? Project.now.name : '';
}).observe($('sharebox'), { attributes: true, attributeFilter: ['open'] });

// ---------------------------------------------------------------- the page of the project: do the cabinets go together, do they look like one piece, where do they stand, how big is it all
// one kind of thing put right at every place where it is
function fixAll(code) { const S = Project.S, n = s => S.board(s).issues.filter(x => x.code === code); let s = Project.look().set; const s0 = s; for (let k = 0; k < 80; k++) { const i = n(s).find(x => x.fixes && x.fixes.length); if (!i) break; const t = S.altered(s, S.byFix(i.fixes[0])); if (n(t).length >= n(s).length) break; s = t; } return s === s0 ? null : s; }
let glow = 0; const point = id => { Stage.hover({ type: 'cab', id }); clearTimeout(glow); glow = setTimeout(() => Stage.hover(null), 2600); };
function fits(el) {
  const I = Project.board().issues, bad = I.filter(i => i.level === 'bad'), warn = I.filter(i => i.level === 'warn'), all = [...bad, ...warn, ...I.filter(i => i.level === 'info')], same = c => all.filter(i => i.code === c).length, told = i => Project.told(i.text, i.cells), seen = new Map(), done = 'Changed.', id = i => (Project.now.cols[i.cells[0][0]] || [])[i.cells[0][1]];
  el.replaceChildren(make('p', bad.length ? 'warn' : 'good', bad.length ? `${bad.length === 1 ? 'One thing does' : `${bad.length} things do`} not fit yet.` : 'They all go together.'));
  if (bad.length > 1) { const f = Project.fitAll(); if (f) el.append(button('primary wide', f.left ? 'Fix what can be fixed' : 'Make them all fit', () => Project.adopt(f.set, null, f.left ? 'Some things still need you.' : 'They all go together now.'))); }
  for (const i of all) {      // the same thing at many places: said once for touching fronts, twice for the rest
    const k = (seen.get(i.code) || 0) + 1, n = same(i.code); seen.set(i.code, k);
    if (i.code === 'fronts' && n > 1) { if (k > 1) continue; const f = fixAll('fronts'), d = make('div', 'notice calm'), a = make('div', 'actions'); d.append(make('div', '', 'The drawer fronts of cabinets side by side touch. They can rub if the prints come out a little wide.')); if (f) { a.append(button('primary', 'Make the fronts of all neighbors a little narrower', () => Project.adopt(f, null, done))); d.append(a); } el.append(d); continue; }
    const top = i.level === 'warn' ? 1 : 2; if (i.level !== 'bad' && k > top) { if (k === top + 1) el.append(make('div', 'note', `The same at ${n - top} more ${n === top + 1 ? 'place' : 'places'}.`)); continue; }
    const d = make('div', i.level === 'bad' ? 'notice' : i.level === 'warn' ? 'notice calm' : 'note'), a = make('div', 'actions'); d.append(make('div', '', told(i)));
    for (const f of i.fixes || []) a.append(button(a.querySelector('.primary') ? '' : 'primary', Project.told(f.text, i.cells).replace(/\.$/, ''), () => Project.adopt(Project.fixBy(f), null, done))); if (i.level !== 'info' && id(i)) a.append(button('', 'Show me', () => point(id(i))));
    if (a.children.length) d.append(a); el.append(d);
  }
}
function looks(el) {
  const O = Project.offers(), K = Project.board().keys || {}, P = Project.now, plugs = K.sbs_plug && !P.plugs, easy = O.filter(o => !o.ask).length + (plugs ? 1 : 0), any = O.length || plugs, done = 'Changed.'; el.replaceChildren(make('p', any ? 'note' : 'good', any ? 'These make it look like one piece:' : 'It looks like one piece.'));
  if (easy > 1) el.append(button('primary wide', easy < O.length + (plugs ? 1 : 0) ? 'Do the simple ones' : 'Do all of these', () => Project.adopt(Project.lookAll(), K.sbs_plug ? { plugs: true } : null, done)));
  for (const o of O) el.append(button('wide', o.text, () => Project.adopt(Project.altered(o.changes), null, done))); if (plugs) el.append(button('wide', 'Close the open key holes with small plugs', () => Project.change(q => { q.plugs = true; }, 'The plugs are in the print plan now.')));
}
function stands(el) {
  const now = Project.board().base || 'none', g = make('div', 'seg'), on = now !== 'none'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Where do they stand?');
  for (const [v, t] of [['none', 'Table or shelf'], ['low', 'Floor, low base'], ['high', 'Floor, high base']]) { const x = button('', t, () => { if (v !== now) Project.stand(v); }); x.setAttribute('aria-pressed', String(v === now)); g.append(x); }
  el.replaceChildren(g); if (on) el.append(make('p', 'note', `One line along the floor, with room for your toes. Every cabinet in the bottom row gets a base.${Experimental.is('floor_base') ? ' Experimental: not test-printed yet.' : ''}`));
}
function numbers(el) {
  const b = Project.board(), K = b.keys || {}, P = Project.now, D = cabs().reduce((a, id) => a + Project.facts(id).get('num_drawers'), 0), fact = (t, v, note) => { const f = make('div', 'fact'), a = make('span', '', t); if (note) a.append(make('small', 'note', note)); f.append(a, make('span', '', v)); return f; }, size = make('span', '', `${Project.size().map(Math.round).join(' × ')} mm`); size.append(make('small', '', `${Project.size().map(v => (v / 25.4).toFixed(1)).join(' × ')} in`));
  const f = fact('Size, closed', '', 'Width, depth, height'); f.lastChild.replaceWith(size); el.replaceChildren(f, fact('What it is', `${many(cabs().length, 'cabinet')}, ${many(D, 'drawer')}`), fact('Joining keys', K.sbs_key || K.sbs_tall_key ? [K.sbs_key ? many(K.sbs_key, 'key') : '', K.sbs_tall_key ? many(K.sbs_tall_key, 'tall key') : ''].filter(Boolean).join(' and ') : 'None needed', K.sbs_key || K.sbs_tall_key ? `Small keys hold neighbors together.${K.sbs_tall_key ? ' Tall keys hold four cabinets where they meet.' : ''} They are in the print plan.` : ''));
  if (K.sbs_plug) { const l = make('label', 'bool'), i = make('input'), t = make('span'); i.type = 'checkbox'; i.checked = !!P.plugs; i.addEventListener('change', () => Project.change(q => { if (i.checked) q.plugs = true; else delete q.plugs; })); t.append(make('span', 't', 'Close the open key holes'), make('span', 'note', `${many(K.sbs_plug, 'small plug')} for the key holes that stay open on the outside.`)); t.lastChild.style.display = 'block'; l.append(i, t); el.append(l); }
}
// ---- one cabinet among others
function others(el, id) {
  const me = Project.item(id), rest = cabs().filter(x => x !== id), names = rest.length > 3 ? 'The others' : list(rest.map(Project.call)); el.replaceChildren(); if (Project.isOwn(me.state) || !rest.length) return;
  el.append(button('wide', 'Use these colors for all cabinets', () => Project.change(q => { for (const x of rest) { const i = Project.item(x, q), n = Project.facts(x).get('num_drawers'), piece = Object.entries((me.state.paint || {}).piece || {}).filter(([k]) => { const p = Paint.piece(k); return !p || p.n === undefined || p.n < n; }); i.state = { ...i.state, paint: JSON.parse(JSON.stringify({ ...me.state.paint, piece: Object.fromEntries(piece) })) }; } }, `${names} ${rest.length > 1 ? 'have' : 'has'} these colors now.`)),
    button('wide', 'Make them all like this one', () => Project.change(q => { for (const x of rest) { const i = Project.item(x, q); i.state = { ...JSON.parse(JSON.stringify(me.state)) }; i.at = Date.now(); } }, `${names} ${rest.length > 1 ? 'are' : 'is'} like ${Project.call(id)} now.`)), make('p', 'note', `The second one changes ${names} completely: size, drawers and what is in them. Undo brings it back.`));
}
// a design that was put here from an older list and was changed there since
function newer(id) { const i = Project.item(id), d = i.from && Designs.list.find(x => x.id === i.from && x.at > i.at), f = d && Project.S.facts(d); return f && f.code !== Project.facts(id).code ? d : null; }
function newerNote(el, id) { const d = newer(id); el.replaceChildren(); if (!d) return; const n = make('div', 'notice calm'), a = make('div', 'actions'); a.append(button('', 'Use the changed one', () => Project.change(q => { const i = Project.item(id, q); i.name = d.name; i.state = JSON.parse(JSON.stringify(d.state)); i.at = Date.now(); }, 'Changed.'))); n.append(make('span', '', `${d.name} was changed after you put it here.`), a); el.append(n); }

// ---------------------------------------------------------------- adding a design that is there already: saved ones, those of others that were opened here, or one from a message
const box = document.createElement('dialog'); box.id = 'dk-add'; box.setAttribute('aria-labelledby', 'dk-addh');
box.innerHTML = '<div class="dhead"><h2 id="dk-addh">Add from another project</h2><button type="button" id="dk-addclose">Close</button></div><div class="dbody"><div id="dk-addlist"></div><h3><label for="dk-paste">From a message or a link</label></h3><div class="row"><input type="text" id="dk-paste" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste it here"><button type="button" id="dk-pasted">Add</button></div><p class="note warn" id="dk-pastenote" role="status"></p></div>'; body.append(box);
$('dk-addclose').addEventListener('click', () => box.close()); box.addEventListener('click', e => { if (e.target === box) box.close(); });
const inWords = st => { const w = Designs.words(st); return w.size.replace(/^./, c => c.toUpperCase()); };
function card(d) {
  const r = make('div', 'ar-card'), t = make('div'), st = Designs.read(d.state), img = make(d.pic ? 'img' : 'span', d.pic ? '' : 'dk-icon'); if (d.pic) { img.alt = ''; img.src = d.pic; } else img.innerHTML = svg(Tree.ICONS[Project.isOwn(d.state) ? 'own' : 'cab']); t.append(make('b', '', d.name), make('span', 'note', (st ? inWords(st) : 'Made with a newer version of this page. Reload the page to use it') + (d.who ? `. By ${d.who}` : '')));
  const b = button('', 'Add', () => join(d)); b.setAttribute('aria-label', `Add ${d.name}${d.of ? ` from ${d.of}` : ''}`); b.disabled = !st; r.append(img, t, b); return r;
}
// the cabinets of a project, as cards. One that is alone in it has the project's picture and its name
const cardsOf = x => { let n = 0; return x.p.items.map(i => ({ name: i.name || (x.p.items.length === 1 ? x.name : Project.isOwn(i.state) ? 'A drawer' : `Cabinet ${i.no || ++n}`), who: i.who, state: i.state, of: x.name, pic: x.p.items.length === 1 ? Project.picOf(x) : '' })); };
function choose() {
  const L = $('dk-addlist'), all = Project.list().filter(x => x.p), of = Arrange.opened; L.replaceChildren(...all.flatMap(x => { const c = cardsOf(x).map(card); if (c.length < 2) return c; const d = make('div', 'dk-of'); d.append(make('h3', '', x.name), ...c); return [d]; }), ...(of.length ? [make('h3', '', 'Designs of others you opened'), ...of.map(card)] : []));
  if (!all.length && !of.length) L.append(make('p', 'note', 'You have no other project yet.')); $('dk-paste').value = ''; $('dk-pastenote').textContent = ''; box.showModal();
}
function join(d) { if (box.open) box.close(); if ($('incoming').open) $('incoming').close(); const c = { name: d.name || '', who: d.who || '', state: d.state, from: d.from || '' }; if (Project.isOwn(d.state)) { const id = Project.add(c, null); if (id) Workspace.select({ type: 'cab', id }, { force: true }); return; } Workspace.place(c, d.name || 'the new cabinet'); }
async function paste() {
  const n = $('dk-pastenote'), p = Plain.compact($('dk-paste').value), t = p ? p.hash : $('dk-paste').value; n.textContent = p ? p.why || p.told.join(' ') : ''; if (p && p.why) return;
  try {
    const s = await LinkModel.open(() => Arrange.decode(t)); if (s) { box.close(); Designs.arriveSet(s, false, true); return; }
    const d = await LinkModel.open(() => ShareCode.find(t)); if (!d) { n.textContent = 'There is no design in this text. Copy the whole message and paste it here.'; return; }
    const st = G.design.read(d), c = { name: st.name || '', who: d.who, state: Designs.bare(st) }; if (!Project.isOwn(c.state)) Arrange.remember({ ...c, name: c.name || 'Shared design' }); join(c);
  } catch (e) { n.textContent = LinkModel.TOLD[e.message] || LinkModel.TOLD.damaged; }
}
$('dk-pasted').addEventListener('click', paste); $('dk-paste').addEventListener('keydown', e => { if (e.key === 'Enter') paste(); });

// ---------------------------------------------------------------- a design that was made for another printer and does not fit the person's own: it stays as it came, and here is what would change. The same for a cabinet
// that was saved too big for its own printer, which an older page could do (app.js: left): it stays as it was saved
const guest = make('div'); guest.id = 'dk-guest'; guest.setAttribute('role', 'status'); $('fitchange').after(guest);
function guests() {
  const l = Project.held ? Project.misfits() : null, big = !l && G.left, key = l ? JSON.stringify([Project.mine, l]) : big ? JSON.stringify([G.state.bed, G.state.chosen, big]) : ''; if (guest.dataset.key === key) return; guest.dataset.key = key; guest.replaceChildren();
  if (big) {
    const t = make('div'), of = `${G.state.chosen ? 'your' : 'the'} ${Rules.nameOf(G.state.bed)}`; t.append(make('b', '', big.tall ? `This cabinet is too tall for ${of}` : `Not all of this cabinet fits ${of}`), make('span', 'note', `It is as you saved it, nothing was changed. To fit, this would change: ${big.words.join(', ')}.`));
    guest.append(t, button('primary', 'Make it fit', () => { const n = G.mend(); UI.tell(`It fits now: ${n.join(', ')}.`, true); const h = document.querySelector('#tree [tabindex="0"]'); if (h && h.offsetParent) h.focus(); })); return;
  }
  if (!l) return;
  const name = Rules.nameOf(Project.mine), t = make('div'); t.append(make('b', '', l.length ? `Not all of this fits your ${name}` : `This fits your ${name}`));
  if (l.length > 3) { const d = make('details'), u = make('ul'); u.append(...l.map(x => make('li', '', x))); d.append(make('summary', '', Project.many ? `${l.length} cabinets would change` : `${l.length} things would change`), u); t.append(d); } else t.append(make('span', 'note', l.length ? `To fit, this would change: ${l.join(Project.many ? '; ' : ', ')}.` : 'It was made for another printer.'));
  guest.append(t, button('primary', l.length ? 'Make it fit' : `Use my ${name}`, () => { Project.fitMine(); const h = document.querySelector('#tree [tabindex="0"]'); if (h && h.offsetParent) h.focus(); }));
}
{ const c = G.on.changed; G.on.changed = () => { c(); guests(); }; Project.on(() => queueMicrotask(guests)); const r = G.on.ready; G.on.ready = () => { r(); guests(); }; }

// ---------------------------------------------------------------- opening: a link with several cabinets is a project of its own. The one on the screen is kept
// the cabinets of a project that came as a link, or as a file, beside those that are here. The person says on which side
function beside(p) {
  const go = left => { if (Project.addAll(p, left)) { Workspace.select({ type: 'project' }, { force: true }); Stage.look({ reset: true }); } }, n = p.cols.flat().length; if (!n || !cabs().length) { go(false); return; }
  if (p.items.length === 1) { const i = p.items[0]; join({ name: i.name || p.name, who: i.who, state: i.state }); return; }
  setTimeout(() => Workspace.menu([{ t: 'On the left', icon: LEFT, f: () => go(true) }, { t: 'On the right', icon: RIGHT, f: () => go(false) }], null, `Where should the ${many(n, 'cabinet')} stand?`), 0);
}
const LEFT = '<path d="M3 5h7v14H3zM14 8h7v11h-7z" /><path d="M4.500 12h4M6.500 10v4"/>', RIGHT = '<path d="M3 8h7v11H3zM14 5h7v14h-7z"/><path d="M15.500 12h4M17.500 10v4"/>';
const front = () => Workspace.select(several() ? { type: 'project' } : { type: 'cab', id: Project.now.active }, { force: true });
function take(s) {
  if (s.p) { const ok = Project.open(s.p); if (ok) { front(); UI.tell(`${s.name || 'The project'} is open.${typeof ok === 'string' ? ' ' + ok : ''}`, true); } return; }
  const same = Project.now.cols.length && Project.link() === `${Host.address}#s-${Project.S.encode({ ...s, name: Project.now.name })}`; if (same) { Workspace.select({ type: 'project' }, { force: true }); UI.tell('This project is open already.'); return; }
  const ok = Project.openSet(s), had = ok && Project.list()[0]; if (!ok) return; front(); UI.tell(`${s.name || 'The project'} is open.${typeof ok === 'string' ? ' ' + ok : ''}${had ? ' Yours is under My projects.' : ''}`, true);
}
G.hooks.take = take; G.hooks.several = () => Project.now.items.length > 1 || !!Project.now.name;
{ const b = button('', 'Add it to my project', () => { const w = Designs.coming; if (!w) return; if (w.set) { const p = w.set.p || Project.fromSet(w.set); $('incoming').close(); beside(p); return; } const st = G.design.read(w.d), c = { name: st.name || '', who: w.d.who || '', state: Designs.bare(st) }; if (!Project.isOwn(c.state)) Arrange.remember({ ...c, name: c.name || 'Shared design' }); join(c); }); b.id = 'in-join'; $('in-open').after(' ', b); G.hooks.arrived = (w, first) => { b.textContent = w.set ? first ? 'Add its cabinets here' : 'Add its cabinets to my project' : 'Add it to my project'; b.className = first ? 'primary' : ''; $('in-open').className = first ? '' : 'primary'; if (first) { $('in-open').textContent = 'Open it by itself'; $('in-open').before(b, ' '); } else $('in-open').after(' ', b); b.hidden = !w.d && !w.set || G.plainOne && Project.now.items.length < 2 && !Project.now.name; }; }
$('in-open').addEventListener('click', () => setTimeout(() => { if (UI.tab === 'Item') front(); }));

// ---------------------------------------------------------------- My projects: one list of everything that was made here, on the first page (home.js). The one that was open last stands first and is large. Each has three
// buttons, for the three reasons why one opens a project: its design, its print plan, its instructions. A tap on its picture or its name goes on where one was
const desk = $('dk-projects'), P1 = () => Project.byId(Project.now.id), called = x => x.id === Project.now.id ? Project.now.name || x.name : x.name || 'My project';
const fresh = () => { G.plain(); Workspace.select({ type: 'cab', id: Project.now.active }, { force: true }); };
// what is in it, by name
const named = p => { const l = p.items.map(i => i.name).filter(Boolean); return l.length > 4 ? `${l.slice(0, 3).join(', ')} and more` : l.join(', '); };
const inside = p => { const n = p.cols.flat().length, d = p.cols.flat().reduce((a, id) => { try { return a + Drawers.list(Project.S.facts(p.items.find(i => i.id === id)).get).length; } catch (_) { return a; } }, 0); return [n && many(n, 'cabinet'), n && d && many(d, 'drawer'), p.own.length && `${many(p.own.length, 'drawer')} you have`].filter(Boolean).join(', '); };
const day = t => { if (!t) return ''; const d = new Date(t), n = new Date(), days = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() === n.getFullYear() ? {} : { year: 'numeric' }) }); };
const OF = { name: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', file: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>', rm: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>' };
let naming = '', drawn = '';
// the page of a project one was on when one left it, and what was chosen there. Kept in this browser, for the last ones
const WHERE = 'gfd-where-v1', spots = () => { try { const o = JSON.parse(localStorage.getItem(WHERE)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (_) { return {}; } };
function leave(t = UI.last) { if (!Project.now || !['Item', 'Print', 'How'].includes(t)) return; const o = spots(), id = Project.now.id; delete o[id]; o[id] = { tab: t, sel: Workspace.sel }; G.store(WHERE, JSON.stringify(Object.fromEntries(Object.entries(o).slice(-60)))); }
// tab: one of its pages; without it the one from before. Design is about a cabinet, Print and Instructions begin with everything
function enter(tab) { const was = spots()[Project.now.id] || {}, to = tab || was.tab || 'Item', s = (!tab || tab === was.tab) && was.sel && (was.sel.type === 'project' || Project.item(was.sel.id)) ? was.sel : several() && to !== 'Item' ? { type: 'project' } : { type: 'cab', id: Project.now.active }; if (to === 'Item') Workspace.select(s, { force: true }); else { Workspace.select(s, { stayPage: true, force: true, quiet: true }); UI.show(to); } Home.land(); }
function openAt(x, tab) { if (x.id !== Project.now.id) { if (!x.p) { UI.tell('This one was made with a newer version of this page. Reload the page to open it.'); return; } const ok = Project.open(x.p); if (!ok) return; if (typeof ok === 'string') setTimeout(() => UI.tell(ok, true)); } enter(tab); }
function shareIt(x) {
  if (x.id === Project.now.id) { Designs.share(); return; } const p = x.p; if (p.items.length === 1) { Designs.share({ ...p.items[0].state, name: called(x) }, p.items[0].who); return; }
  Designs.share(null, '', { name: called(x), title: 'Share this project', label: 'Name of the project', link: () => Project.link((Project.byId(x.id) || x).p), rename: n => { if (n) Project.renameOf(x.id, n); } });
}
const toFile = id => { const x = Project.byId(id); if (x && x.p) Designs.toFile(x.p, called(x)); };
function manage(x, by) {
  const here = x.id === Project.now.id, off = !x.p; Workspace.menu([{ t: 'Rename', icon: OF.name, off, f: () => { naming = x.id; projects(true); const i = desk.querySelector('input'); if (i) { i.focus(); i.select(); } } }, { t: 'Copy', icon: OF.copy, off, f: () => Project.copyOut(x.id) }, { t: 'Share', icon: OF.share, off, f: () => shareIt(x) }, { t: 'Print one part again', icon: '<path d="M14 4a5 5 0 0 0-5.500 6.500L3 16l5 5 5.500-5.500A5 5 0 0 0 20 10l-3 3-3-1-1-3 3-3z"/>', off: off || !x.p.cols.length, f: () => Spare.project(here ? null : x.p) }, ...(Host.files ? [{ t: 'Save to a file', icon: OF.file, off, f: () => toFile(x.id) }] : []), { t: 'Remove', icon: OF.rm, off: here || !!x.odd, ...(here ? { sub: 'It is open. Open another one first' } : {}), f: () => { Project.forget(x.id); $('dk-new').focus({ preventScroll: true }); } }], by);
}
const TABS = [['Item', 'Design'], ['Print', 'Print'], ['How', 'Instructions']];
// when its next plates start, as one says it: tonight, tomorrow, on Sunday
const soon = n => { if (!n || !n.n) return ''; const d = new Date(n.at), t = new Date(), days = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5), w = days < 0 ? 'Next' : !days ? d.getHours() >= 17 ? 'Tonight' : 'Today' : days === 1 ? 'Tomorrow' : days < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : 'Next'; return `${w}: ${many(n.n, 'plate')}`; };
function state(f) { const s = make('span', `dk-state is-${f.state}`), b = make('i'); b.setAttribute('aria-hidden', 'true'); s.append(b, make('span', '', f.text)); if (f.state === 'printing' && f.total) { const m = make('span', 'dk-bar'), u = make('i'); u.style.width = `${Math.round(100 * f.part)}%`; m.append(u); m.setAttribute('aria-hidden', 'true'); s.append(m); } return s; }
function row(x, n) {
  const here = x.id === Project.now.id, lead = !n, d = make('div', `dk-proj${here ? ' on' : ''}${lead ? ' lead' : ''}`), name = called(x), big = lead && here ? Project.photo(...(innerWidth > 800 && innerHeight > 520 ? [640, 480] : [760, 380])) : '', s = big || Project.picOf(x), pic = make(s ? 'img' : 'span', s ? 'dk-pic' : 'dk-pic dk-none'); d.dataset.id = x.id; if (lead && here && !big) d.classList.add('soon'); if (s) { pic.alt = ''; pic.src = s; pic.addEventListener('error', () => { const n = make('span', 'dk-pic dk-none'); n.innerHTML = svg(Tree.ICONS.project); pic.replaceWith(n); }); } else pic.innerHTML = svg(Tree.ICONS.project);
  const note = x.p ? inside(x.p) : 'Made with a newer version of this page', when = `${x.p && Project.older(x.p) ? 'Earlier design. ' : ''}${day(x.at)}`, f = x.p && !Project.older(x.p) ? Progress.of(x.p) : null;
  if (naming === x.id) {
    const f = make('form'), i = make('input'); i.type = 'text'; i.maxLength = 60; i.value = name; i.setAttribute('aria-label', 'Name of the project'); const end = yes => { if (naming !== x.id) return; naming = ''; const v = i.value; if (yes) Project.renameOf(x.id, v); projects(true); const o = [...desk.children].find(e => e.dataset.id === x.id); if (o) o.querySelector('.dk-open').focus({ preventScroll: true }); };
    i.addEventListener('change', () => { if (naming === x.id && i.value.trim()) Project.renameOf(x.id, i.value); });      // (also when one goes on to something else without OK)
    f.append(i, button('primary', 'OK', () => end(true))); f.addEventListener('submit', e => { e.preventDefault(); end(true); }); i.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); } }); d.append(pic, f); return d;
  }
  const o = button('dk-open', '', () => openAt(x)), t = make('span', 'dk-words'); t.append(make('b', '', name), ...(f && f.state !== 'none' ? [state(f)] : []), make('span', 'note', [note, when].filter(Boolean).join('. '))); o.append(pic, t); if (here) o.setAttribute('aria-current', 'true'); o.setAttribute('aria-label', `Go on with ${name}. ${f && f.state !== 'none' ? f.text + '. ' : ''}${note}. ${when}`);
  const m = button('dk-more', '', () => manage(x, m)); m.innerHTML = svg('<circle cx="5" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="19" cy="12" r="1.300"/>'); m.setAttribute('aria-label', `More for ${name}`); m.setAttribute('aria-haspopup', 'menu'); d.append(o, m); if (!x.p) return d;
  // (an earlier design is only kept for its spare parts)
  const g = make('div', 'dk-go'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', name); if (Project.older(x.p)) g.append(button('', 'Print one part again', () => Spare.project(x.p)), button('', 'Open it', () => openAt(x))); else for (const [k, w] of TABS) { const b = button('', '', () => openAt(x, k)), u = make('span', '', w); b.dataset.tab = k; b.innerHTML = $('t-' + k).querySelector('svg').outerHTML; if (lead) u.append(make('small', '', k === 'Item' ? note : k === 'Print' ? f.state === 'built' || f.state === 'printed' ? 'Or one part again' : soon(f.next) || 'What prints when' : f.state === 'built' ? 'How it goes together' : 'Step by step')); b.append(u); b.setAttribute('aria-label', `${w}, ${name}`); g.append(b); } d.append(g); return d;
}
addEventListener('pagehide', () => { if (UI.tab !== 'Home') leave(UI.tab); });      // (who closes the page in the middle of something, too)
let later = 0, tries = 0;
function projects(force) {
  if (naming && !force && desk.querySelector('input')) return; clearTimeout(later); const whole = !window.Stage || G.no3d || Stage.whole; if (!whole && tries++ < 90) later = setTimeout(() => { if (UI.tab === 'Home') projects(); }, 700);      // (its picture, when all of it is there)
  Project.snap(); const L = [P1(), ...Project.list()], key = JSON.stringify([naming, whole, L.map(x => [x.id, called(x), x.at, Project.picOf(x).length, x.p && !Project.older(x.p) && Progress.of(x.p).text, x.id === Project.now.id && inside(x.p)])]); if (key === drawn && !force) return; drawn = key;
  const at = desk.contains(document.activeElement) && document.activeElement.closest('.dk-proj'), who = at && (document.activeElement.dataset.tab ? `[data-tab=${document.activeElement.dataset.tab}]` : document.activeElement.className === 'dk-more' ? '.dk-more' : '.dk-open'); desk.replaceChildren(...L.map(row)); if (whole && desk.querySelector('.soon') && !G.no3d && tries++ < 90) later = setTimeout(() => { if (UI.tab === 'Home') { drawn = ''; projects(); } }, 700); if (at && !naming) { const o = [...desk.children].find(e => e.dataset.id === at.dataset.id), b = o && (o.querySelector(who) || o.querySelector('.dk-open')); if (b) b.focus({ preventScroll: true }); }
}
$('dk-new').addEventListener('click', fresh);
$('dk-link').addEventListener('click', () => { const b = $('dk-linkbox'); b.hidden = !b.hidden; $('dk-link').setAttribute('aria-expanded', String(!b.hidden)); if (!b.hidden) $('pasted').focus(); });
const again = () => { if (UI.tab === 'Home' && Project.now) Home.show(); };
{ const t = G.on.tab; G.on.tab = n => { if (n === 'Home' && window.Workspace && Workspace.on) leave(); t(n); if (n === 'Home') { naming = ''; drawn = ''; tries = 0; Home.show(); } }; const c = G.on.changed; G.on.changed = () => { c(); again(); }; const s = G.hooks.still; G.hooks.still = () => { if (s) s(); again(); }; Project.on(w => { if (w === 'list') again(); }); }

// ---------------------------------------------------------------- a drawer that is printed already was changed: one line, once, with Undo. The print plan has the new parts anyway
// (its color does not matter: a part in another color still counts. Its name only if the label is printed)
{ let was = null; const seen = new Map(), look = () => { const f = Project.facts(Project.now.active), size = ['grid_width', 'grid_depth'].map(f.get).join(); return Drawers.list(f.get).map(d => ({ text: d.text, form: JSON.stringify([size, d.type, d.v, d.slides, d.bottom, d.layout, d.pull, d.bottom === 'things' ? d.things : 0]) })); };
  const check = () => {
    if (!Project.now) return; const id = Project.now.active, own = Project.isOwn(G.state), now = own ? [] : look(), old = was; was = { p: Project.now.id, id, now }; if (G.canRedo) seen.clear(); if (own || !old || old.p !== was.p || old.id !== id || G.canRedo || UI.tab === 'Print') return; if (JSON.stringify(old.now) === JSON.stringify(now)) return;
    const parts = Printed.now.plates.filter(x => x.state === 'started' || x.state === 'printed').flatMap(x => x.parts.map((p, n) => ({ ...p, key: `${x.id} ${n}` }))).filter(p => p.cab && p.cab.replace(/#\d+$/, '') === id); if (!parts.length) return; const hit = [];
    now.forEach((d, k) => { const same = old.now.some(o => o.form === d.form && o.text === d.text); if (same) return; const at = old.now.length === now.length ? old.now[k] : null, mine = parts.filter(p => p.drawer === k), label = parts.filter(p => (p.covers || []).some(([j]) => j === k)), l = !at || at.form !== d.form ? mine : label; if (!l.length) return; const key = l[0].key + k, sign = d.form + (l === label ? d.text : ''); if (seen.has(key)) { if (seen.get(key) === sign) seen.delete(key); return; } seen.set(key, at ? at.form + (l === label ? at.text : '') : ''); hit.push(k); });
    if (hit.length) G.on.also(hit.length > 1 ? 'Drawers here are printed already. The new parts are in the print plan.' : 'This drawer is printed already. The new parts are in the print plan.', true);
  }; const c = G.on.changed; G.on.changed = () => { c(); check(); }; const r = G.on.ready; G.on.ready = () => { r(); check(); }; }

// an arrangement in words: drawers one has already are not cabinets
const setWords = s => { const l = s.cols.flat().map(i => s.cabs[i]), own = l.filter(c => Project.isOwn(c.state)).length, n = l.length - own; return [n && many(n, 'cabinet'), own && many(own, 'drawer') + ' that you have'].filter(Boolean).join(' and '); };
Printed.on(() => again()); window.Desk = { named, projects, openAt, enter, toFile, setWords, print, plan, share: single, fits, looks, stands, numbers, others, newerNote, choose, join, take, words, get all() { return all; } };
}
