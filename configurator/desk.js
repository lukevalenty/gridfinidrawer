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
  const yes = n === 'Print' && all && several(), one = !yes && G.pick.mode === 'drawer'; roomNow(yes); what.hidden = Project.now.items.length < 2 && !one; body.classList.toggle('onedrawer', n === 'Print' && one && G.drawers().length > 1);
  if (yes) { PrintPlan.set(Project.job()); if (!planned) { planned = true; PrintPlan.show(true, { setup, plan: room }); } } else if (planned) { planned = false; PrintPlan.show(false); PrintPlan.set(null); } Experimental.notes();
  if (what.hidden || n !== 'Print') return; const o = [...(several() ? [['all', `The whole project: ${many(cabs().length, 'cabinet')}`]] : []), ...cabs().concat(Project.now.own).map(id => [id, Project.now.items.length < 2 ? 'The whole cabinet' : `Only ${Project.call(id)}`])], D = Project.isOwn(G.state) ? [] : G.drawers().map((_, k) => [`d${k}`, `Only the drawer ${Tree.nameOfDrawer(G.drawers()[k], k)}`]).reverse(), key = JSON.stringify([o, D, Project.now.active]);
  if (pickBox.dataset.key !== key) { pickBox.dataset.key = key; const g = make('optgroup'); g.label = Project.now.items.length < 2 ? 'One drawer' : `One drawer of ${Project.call(Project.now.active)}`; g.append(...D.map(([v, t]) => new Option(t, v))); pickBox.replaceChildren(...o.map(([v, t]) => new Option(t, v)), ...(D.length ? [g] : [])); } pickBox.value = yes ? 'all' : one ? `d${Math.min(G.pick.drawer || 0, D.length - 1)}` : Project.now.active;
  const own = Project.now.own.map(Project.call), bad = yes ? Project.board().issues.filter(i => i.level === 'bad').length : 0; whatNote.replaceChildren(yes && own.length ? `${list(own)}: choose ${own.length > 1 ? 'them' : 'it'} above to print the bins.` : ''); whatNote.hidden = !yes || !own.length;
  if (bad) { whatNote.hidden = false; const b = button('linkish', 'See what to change', () => Workspace.select({ type: 'project' }, { force: true, open: 'project-fits' })); whatNote.className = 'notice'; whatNote.append(own.length ? ' ' : '', 'Some of these cabinets do not go together yet. ', b); } else whatNote.className = 'note';
}
pickBox.addEventListener('change', () => { const v = pickBox.value; if (/^d\d+$/.test(v)) { print(Project.now.active, Number(v.slice(1))); return; } if (back) { back = false; PrintPlan.turn(true); } G.setPick({ mode: 'all' }); all = v === 'all'; if (!all) Project.activate(v); plan(); UI.refresh(); });
{ const t = G.on.tab; G.on.tab = n => { if (n === 'Print') plan(n); t(n); if (n !== 'Print') { plan(n); if (back) { back = false; PrintPlan.turn(true); } G.setPick({ mode: 'all' }); all = true; } }; }
{ const c = G.on.changed; G.on.changed = () => { c(); if (UI.tab === 'Print') plan(); }; }
G.hooks.gets = () => planned ? cabs().map(id => Project.facts(id).get) : null;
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
  el.append(button('wide', 'Use these colors for all cabinets', () => Project.change(q => { for (const x of rest) { const i = Project.item(x, q), piece = (st, own) => Object.fromEntries(Object.entries((st.paint || {}).piece || {}).filter(([k]) => /^drawer_face_/.test(k) === own)); i.state = { ...i.state, paint: { ...JSON.parse(JSON.stringify(me.state.paint || {})), piece: { ...piece(me.state, false), ...piece(i.state, true) } } }; } }, `${names} ${rest.length > 1 ? 'have' : 'has'} these colors now.`)),
    button('wide', 'Make them all like this one', () => Project.change(q => { for (const x of rest) { const i = Project.item(x, q); i.state = { ...JSON.parse(JSON.stringify(me.state)) }; i.at = Date.now(); } }, `${names} ${rest.length > 1 ? 'are' : 'is'} like ${Project.call(id)} now.`)), make('p', 'note', `The second one changes ${names} completely: size, drawers and what is in them. Undo brings it back.`));
}
// a design that was put here from My designs and was changed there since
function newer(id) { const i = Project.item(id), d = i.from && Designs.list.find(x => x.id === i.from && x.at > i.at), f = d && Project.S.facts(d); return f && f.code !== Project.facts(id).code ? d : null; }
function newerNote(el, id) { const d = newer(id); el.replaceChildren(); if (!d) return; const n = make('div', 'notice calm'), a = make('div', 'actions'); a.append(button('', 'Use the one from My designs', () => Project.change(q => { const i = Project.item(id, q); i.name = d.name; i.state = JSON.parse(JSON.stringify(d.state)); i.at = Date.now(); }, 'Changed.'))); n.append(make('span', '', `${d.name} under My designs was changed after you put it here.`), a); el.append(n); }

// ---------------------------------------------------------------- adding a design that is there already: saved ones, those of others that were opened here, or one from a message
const box = document.createElement('dialog'); box.id = 'dk-add'; box.setAttribute('aria-labelledby', 'dk-addh');
box.innerHTML = '<div class="dhead"><h2 id="dk-addh">Add one that is there already</h2><button type="button" id="dk-addclose">Close</button></div><div class="dbody"><div id="dk-addlist"></div><h3><label for="dk-paste">From a message or a link</label></h3><div class="row"><input type="text" id="dk-paste" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste it here"><button type="button" id="dk-pasted">Add</button></div><p class="note warn" id="dk-pastenote" role="status"></p></div>'; body.append(box);
$('dk-addclose').addEventListener('click', () => box.close()); box.addEventListener('click', e => { if (e.target === box) box.close(); });
const inWords = st => { const w = Designs.words(st); return w.size.replace(/^./, c => c.toUpperCase()); };
function card(d) {
  const r = make('div', 'ar-card'), t = make('div'), st = Designs.read(d.state), img = make('img'); img.alt = ''; if (d.pic) img.src = d.pic; else img.style.visibility = 'hidden'; t.append(make('b', '', d.name), make('span', 'note', (st ? inWords(st) : 'Made with a newer version of this page. Reload the page to use it') + (d.who ? `. By ${d.who}` : '')));
  const b = button('', 'Add', () => join(d)); b.setAttribute('aria-label', `Add ${d.name}`); b.disabled = !st; r.append(img, t, b); return r;
}
function choose() {
  const mine = Designs.list.map(d => ({ name: d.name, who: d.who, state: d.state, from: d.id, pic: d.pic })), of = Arrange.opened, L = $('dk-addlist'); L.replaceChildren(...[['My designs', mine], ['Designs of others you opened', of]].filter(x => x[1].length).flatMap(([t, l]) => [make('h3', '', t), ...l.map(card)])); if (!mine.length && !of.length) L.append(make('p', 'note', 'Nothing is saved yet. Designs you save under My designs, and those of others you open, are here.'));
  $('dk-paste').value = ''; $('dk-pastenote').textContent = ''; box.showModal();
}
function join(d) { if (box.open) box.close(); if ($('incoming').open) $('incoming').close(); const c = { name: d.name || '', who: d.who || '', state: d.state, from: d.from || '' }; if (Project.isOwn(d.state)) { const id = Project.add(c, null); if (id) Workspace.select({ type: 'cab', id }, { force: true }); return; } Workspace.place(c, d.name || 'the new cabinet'); }
async function paste() {
  const n = $('dk-pastenote'), p = Plain.compact($('dk-paste').value), t = p ? p.hash : $('dk-paste').value; n.textContent = p ? p.why || p.told.join(' ') : ''; if (p && p.why) return;
  try {
    const s = await LinkModel.open(() => Arrange.decode(t)); if (s) { box.close(); take(s); return; }
    const d = await LinkModel.open(() => ShareCode.find(t)); if (!d) { n.textContent = 'There is no design in this text. Copy the whole message and paste it here.'; return; }
    const st = G.design.read(d), c = { name: st.name || '', who: d.who, state: Designs.bare(st) }; if (!Project.isOwn(c.state)) Arrange.remember({ ...c, name: c.name || 'Shared design' }); join(c);
  } catch (e) { n.textContent = LinkModel.TOLD[e.message] || LinkModel.TOLD.damaged; }
}
$('dk-pasted').addEventListener('click', paste); $('dk-paste').addEventListener('keydown', e => { if (e.key === 'Enter') paste(); });

// ---------------------------------------------------------------- a design that was made for another printer and does not fit the person's own: it stays as it came, and here is what would change
const guest = make('div'); guest.id = 'dk-guest'; guest.setAttribute('role', 'status'); $('fitchange').after(guest);
function guests() {
  const l = Project.held ? Project.misfits() : null, key = l ? JSON.stringify([Project.mine, l]) : ''; if (guest.dataset.key === key) return; guest.dataset.key = key; guest.replaceChildren(); if (!l) return;
  const name = Rules.nameOf(Project.mine), t = make('div'); t.append(make('b', '', l.length ? `Not all of this fits your ${name}` : `This fits your ${name}`));
  if (l.length > 3) { const d = make('details'), u = make('ul'); u.append(...l.map(x => make('li', '', x))); d.append(make('summary', '', Project.many ? `${l.length} cabinets would change` : `${l.length} things would change`), u); t.append(d); } else t.append(make('span', 'note', l.length ? `To fit, this would change: ${l.join(Project.many ? '; ' : ', ')}.` : 'It was made for another printer.'));
  guest.append(t, button('primary', l.length ? 'Make it fit' : `Use my ${name}`, () => { Project.fitMine(); const h = document.querySelector('#tree [tabindex="0"]'); if (h && h.offsetParent) h.focus(); }));
}
{ const c = G.on.changed; G.on.changed = () => { c(); guests(); }; Project.on(() => queueMicrotask(guests)); const r = G.on.ready; G.on.ready = () => { r(); guests(); }; }

// ---------------------------------------------------------------- opening: a link with several cabinets is a project of its own. The one on the screen is kept
const front = () => Workspace.select(several() ? { type: 'project' } : { type: 'cab', id: Project.now.active }, { force: true });
function take(s) {
  const same = Project.now.cols.length && Project.link() === `${Host.address}#s-${Project.S.encode({ ...s, name: Project.now.name })}`; if (same) { Workspace.select({ type: 'project' }, { force: true }); UI.tell('This project is open already.'); return; }
  const had = Project.now.items.length > 1, ok = Project.openSet(s); if (!ok) return; front(); UI.tell(`${s.name || 'The project'} is open.${typeof ok === 'string' ? ' ' + ok : ''}${had ? ' Yours is kept under My designs.' : ''}`, true);
}
G.hooks.take = take; G.hooks.several = () => Project.now.items.length > 1 || !!Project.now.name;
// a design from My designs opens by itself, as always. Beside it: into this project
G.hooks.open = d => { const op = G.hooks.keep(); Project.receive({ ...d.state, name: d.name }, op); UI.show('Drawers'); front(); if (op) UI.kept(op.after.name); };
G.hooks.join = d => join({ ...d, from: d.id });
{ const b = button('', 'Add it to my project', () => { const w = Designs.coming; if (!w || !w.d) return; const st = G.design.read(w.d), c = { name: st.name || '', who: w.d.who || '', state: Designs.bare(st) }; if (!Project.isOwn(c.state)) Arrange.remember({ ...c, name: c.name || 'Shared design' }); join(c); }); b.id = 'in-join'; $('in-open').after(' ', b); G.hooks.arrived = w => { b.hidden = !w.d || G.plainOne && Project.now.items.length < 2 && !Project.now.name; }; }
$('in-open').addEventListener('click', () => setTimeout(() => { if (UI.tab === 'Drawers' || UI.tab === 'Bins') front(); }));

// ---------------------------------------------------------------- My designs: the projects first
const desk = make('div'); desk.id = 'dk-projects'; { const p = $('pane-Designs'); p.querySelector('h2').after(desk); }
const fresh = () => { G.plain(); Workspace.select({ type: 'cab', id: Project.now.active }, { force: true }); };
// what is in it, by name
const named = p => { const l = p.items.map(i => i.name).filter(Boolean); return l.length > 4 ? `${l.slice(0, 3).join(', ')} and more` : l.join(', '); };
function projects() {
  const P = Project.now, L = Project.list(), row = (name, p, note, acts) => { const d = make('div', 'dk-row'), t = make('div'), i = make('span', 'dk-icon'), a = make('div', 'actions'); i.innerHTML = svg(Tree.ICONS.project); t.append(make('b', '', name), make('span', 'note', [words(p), named(p), note].filter(Boolean).join('. ')), a); a.append(...acts.map(([x, f]) => { const b = button('', x, f); b.setAttribute('aria-label', `${x}: ${name}`); return b; })); d.append(i, t); return d; }, when = at => at ? new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  // (without a name of their own: a number, so that one can tell them apart)
  const free = L.filter(x => !x.name); for (const x of free) x.name = `My project ${free.length - free.indexOf(x) + (P.name ? 0 : 1)}`.replace(/ 1$/, '');
  desk.replaceChildren(make('h3', '', 'Projects'), row(Project.title, P, 'On the screen now', [['Open', () => Workspace.select({ type: 'project' }, { force: true })], ['Copy', () => { Project.copyOut(); projects(); }]]),
    ...L.map(x => row(x.name, x.p, when(x.at), [['Open', () => { const ok = Project.open(x.p); front(); UI.tell(`${x.name} is open.${typeof ok === 'string' ? ' ' + ok : ''}`, true); }], ['Remove', () => { Project.forget(x.id); projects(); UI.tell(`${x.name} is removed.`, true); }]])), button('wide', 'Start a new project', fresh), make('h3', '', 'One cabinet by itself'));
  const now = Project.call(P.active); desk.append(make('p', 'note', P.items.length > 1 ? `Save ${now} to use it again in other projects. It is the one you worked on last.` : 'Save this one to use it again in other projects.'));
}
{ const t = G.on.tab; G.on.tab = n => { t(n); if (n === 'Designs') projects(); }; const c = G.on.changed; G.on.changed = () => { c(); if (UI.tab === 'Designs') projects(); }; }

// an arrangement in words: drawers one has already are not cabinets
const setWords = s => { const l = s.cols.flat().map(i => s.cabs[i]), own = l.filter(c => Project.isOwn(c.state)).length, n = l.length - own; return [n && many(n, 'cabinet'), own && many(own, 'drawer') + ' that you have'].filter(Boolean).join(' and '); };
window.Desk = { setWords, print, plan, share: single, fits, looks, stands, numbers, others, newerNote, choose, join, take, words, get all() { return all; } };
}
