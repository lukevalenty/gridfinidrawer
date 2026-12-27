// The page for standing at the printer: one printer, one plate, big enough to read at arm's length. A second face of the same plan (printroom.js): it plans nothing itself.
//   what comes next (number and name as in the file, its picture, which spools go where, which build plate) -> "I started it", if somebody wants to -> "Printed" -> what these parts are and where they go -> the next one
// Nothing has to be marked, nothing is late, nothing counts down. What is tapped on a phone is known on that phone only; the page says that, and offers the way to the computer: the same kind of link back (handover.js).
//   AtPrinter.open(printer id)   .show(): the code for the phone, or the page itself on a phone   .draw(): the plan changed
'use strict';
{
const K = PrintPlan.kit, P = PrintSched, R = PrintRoom, { exact, roughly, many, list, upper, span, dated, now, dot, fil, make, button } = R.words1, touch = matchMedia('(pointer:coarse)').matches;
const box = make('dialog'); box.id = 'stand'; box.setAttribute('aria-labelledby', 'st-name'); document.body.append(box);
box.innerHTML = '<div class="st-top"><div class="st-who" role="group" aria-label="Which printer?"></div><button type="button" class="st-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div><div class="st-body"><div class="st-one"></div></div>';
const who = box.querySelector('.st-who'), one = box.querySelector('.st-one'), pic = make('canvas'), view = PlatePics.view(pic); pic.className = 'st-pic'; pic.setAttribute('role', 'img');
let id = '', over = null, shown = '', busy = '';      // over: the plate that was just taken off, { p, lit, world }
const pages = () => K.printers().filter(p => R.day && R.day.plates.some(x => x.printer === p.id) || !p.off), mine = () => R.day.plates.filter(p => p.printer === id), next = () => mine().filter(p => p.state !== 'started').sort((a, b) => a.start - b.start || a.no - b.no), running = () => mine().filter(p => p.state === 'started').sort((a, b) => a.start - b.start)[0];
const at = t => !dated() ? '' : t <= now() + 20 ? 'whenever you like' : `${roughly(t)}, around ${R.words1.clock(Math.round(t / 30) * 30).replace(':00', '')}`;
const ground = () => { const u = K.unitOf(id); return u && u.plate || (Printers.get(u ? u.r.bed : '') ? '' : 'Textured PEI'); };
const h = (cls, text) => make('p', cls, text), draw1 = (...kids) => { const y = box.querySelector('.st-body').scrollTop, k = document.activeElement && one.contains(document.activeElement) ? document.activeElement.dataset.k : ''; one.replaceChildren(...kids.filter(Boolean)); box.querySelector('.st-body').scrollTop = y; if (k) { const e = one.querySelector(`[data-k="${k}"]`); if (e) e.focus({ preventScroll: true }); } };
const big = (cls, text, f, k) => { const b = button(`st-big ${cls}`, text, f); b.dataset.k = k; return b; };
function title(kick, p) { const t = make('header', 'st-title'), n = make('b', 'st-no', String(p.no)), w = make('div'), e = make('h2', '', R.titleOf(p)); e.id = 'st-name'; e.tabIndex = -1; w.append(h('st-kick', kick), e); t.append(n, w); return t; }
// the spools as they lie in the printer: what is to be done comes with a word, what is right already only with its name
function spools(p) {
  const l = make('ul', 'st-spools'), put = new Set(p.load.map(x => x.code)), from = x => { const y = p.load.find(z => z.code === x), q = y && y.from && y.from !== id && K.printers().find(z => z.id === y.from); return q ? `Put in, it is in ${q.name}` : 'Put in'; };
  for (const o of p.takeOut || []) if (!p.fils.some(f => f.place === o.place)) { const li = make('li', 'out'); li.append(make('span', 'st-place', String(o.place)), dot(o.code), make('span', 'st-fil', fil(o.code).label), make('b', '', 'Take out')); l.append(li); }
  for (const f of p.fils.slice().sort((a, b) => a.place - b.place)) { const li = make('li', put.has(f.code) ? 'put' : ''); li.append(make('span', 'st-place', String(f.place || '')), dot(f.code), make('span', 'st-fil', fil(f.code).label), make('b', '', put.has(f.code) ? from(f.code) : 'Is in')); l.append(li); }
  return l;
}
function picture(p) { const f = make('figure', 'st-fig'); f.append(pic); pic.setAttribute('aria-label', `Plate ${p.no}: ${p.parts.map(e => `${e.name}${e.qty > 1 ? ` ×${e.qty}` : ''}`).join(', ')}`); const k = 'p' + PlatePics.signOf(p, p.bed); if (shown !== k) { shown = k; view.plate(p, p.bed).then(ok => { f.hidden = !ok; }); } return f; }
function after(p) { const l = next().filter(x => x !== p), n = l[0]; return n ? h('st-next', `Then plate ${n.no}, ${R.titleOf(n)}${at(n.start) && n.start > now() + 20 ? `, ${at(n.start)}` : ''}.`) : h('st-next', 'After this one, everything for this printer is printed.'); }
function foot() {
  const d = make('footer', 'st-foot'), t = touch ? 'What you tap here is kept on this phone. The computer does not know it by itself.' : 'What you tap here is kept in this browser.'; d.append(h('', t));
  if (touch) d.append(button('', 'Send it to the computer', send)); d.append(h('st-told', busy)); d.lastChild.setAttribute('role', 'status'); return d;
}
function draw() {
  if (!box.open || !R.day) return; const Q = pages(); if (!Q.some(p => p.id === id)) id = (Q[0] || { id: '' }).id;
  who.replaceChildren(...(Q.length > 1 ? Q.map(p => { const b = button('', p.name, () => { over = null; busy = ''; id = p.id; draw(); top(); }); b.setAttribute('aria-pressed', String(p.id === id)); return b; }) : [make('b', '', Q[0] ? Q[0].name : '')]));
  if (over) { finished(); return; } const run = running(), p = run || next()[0], name = (Q.find(q => q.id === id) || {}).name;
  if (!p) { shown = ''; draw1(Object.assign(make('h2', 'st-all', `Everything for ${name} is printed`), { id: 'st-name' }), h('st-next', R.day.count ? `The other printers have ${many(R.day.count, 'plate')} left.` : 'Enjoy it.'), foot()); return; }
  if (run) { draw1(title(p.end <= now() ? `On ${name}. It should be ready` : `On ${name}. Probably ready ${at(p.end)}`, p), picture(p), big('primary', 'Printed', () => done(p), 'done'), after(p), wrong(p), foot()); return; }
  const g = ground(), f = R.fetched(id), pos = f && f.plates[p.uid] ? h('st-file', `In the print file it is called “${p.no} ${R.titleOf(p)}”.`) : null;
  const pair = make('div', 'st-pair'); pair.append(big('primary', 'I started it', () => { R.begin(p); }, 'go'), big('', 'Printed', () => done(p), 'done'));
  draw1(title(`Next on ${name}`, p), picture(p), h('st-when', [`Prints ${span(p.minutes)}.`, dated() && p.start > now() + 20 ? `Planned for ${at(p.start)}.` : ''].filter(Boolean).join(' ')), make('h3', '', p.load.length ? 'Spools' : 'Spools: nothing to change'), spools(p), ...(g ? [make('h3', '', 'Build plate'), h('st-ground', g)] : []), pos, pair, h('st-may', 'Tapping is not needed for printing. It only keeps this page and the plan up to date.'), after(p), foot());
}
const wrong = p => { const b = button('linkish', 'Something went wrong', () => { const l = make('div', 'st-wrong'); l.append(make('h3', '', 'What went wrong?'), h('', 'It is printed again on another plate.')); for (const e of p.parts) l.append(big('', e.name, () => { R.fail(p, [{ id: e.id, qty: 1 }]); draw(); }, 'w' + e.id)); l.append(big('', 'The whole plate', () => { R.fail(p); draw(); }, 'wall'), button('linkish', 'Back', draw)); draw1(title('Plate', p), l); }); b.dataset.k = 'wrong'; return b; };
const top = () => { box.querySelector('.st-body').scrollTop = 0; const e = one.querySelector('h2'); if (e) e.focus({ preventScroll: true }); };
// ---------------------------------------------------------------- off the printer: what these parts are, and where they go
async function done(p) {
  const W = await PlatePics.cabinets(), s = W && PrintDay.spots(R.day, W), lit = s ? s.items[p.uid] || [] : [], goes = new Map();
  p.items.forEach((it, i) => { const st = R.stepOf(it.step), k = st ? R.nameOfStep(st) : 'Other parts', n = (p.parts.find(e => e.id === it.id) || {}).name || '', m = goes.get(k) || goes.set(k, new Map()).get(k); m.set(n, (m.get(n) || 0) + 1); });
  const steps = (p.for || []).map(f => R.stepOf(f.step)).filter(Boolean), full = steps.filter(x => !R.day.plates.some(y => y !== p && (y.for || []).some(g => g.step === x.key)));
  over = { p, lit: lit.filter(Boolean), was: s ? s.done : [], goes, full, builds: full.filter(x => StepPlan.kit.builds(x)) }; busy = ''; R.done(p); draw(); top();
}
function finished() {
  const { p, lit, was, goes, full, builds } = over, k = 'w' + p.uid, f = make('figure', 'st-fig'), n = next()[0]; f.append(pic); pic.setAttribute('aria-label', 'The cabinets. The parts of this plate have a blue line around them.');
  if (shown !== k) { shown = k; const hit = (l, ci, x) => l.some(s => s.ci === ci && s.test(x)), a = lit[0]; view.world((ci, x) => hit(lit, ci, x) ? 'lit' : hit(was, ci, x) ? 'on' : 'ghost', a && !a.frame ? { ci: a.ci, k: a.k } : null); }
  const l = make('dl', 'st-goes'); for (const [t, m] of goes) l.append(make('dt', '', upper(t)), make('dd', '', [...m].map(([e, q]) => q > 1 ? `${e} ×${q}` : e).join(', ')));
  const how = builds.map(x => button('linkish', `How to put it together: ${R.nameOfStep(x)}`, () => { box.close(); StepPlan.kit.how(x.key); }));
  draw1(title('Printed', p), h('st-full', full.length ? `${upper(list(full.map(x => R.nameOfStep(x))))}: all parts are printed.` : 'Keep these parts together. The rest comes with a later plate.'), f, make('h3', '', 'Where they go'), l, ...how, big('primary', n ? `Next: plate ${n.no}` : 'Done', () => { over = null; draw(); top(); }, 'next'), n ? h('st-next', `${R.titleOf(n)}${at(n.start) ? `. ${upper(at(n.start))}.` : ''}`) : null, foot());
}
// ---------------------------------------------------------------- to the phone, and back
// (which project of the computer a project on this phone is. The computer knows its own one by it when the link comes back, however the design is written)
const CAME = 'gfd-stand-v1', came = () => { try { return JSON.parse(localStorage.getItem(CAME)) || {}; } catch (_) { return {}; } };
const ids = () => [...new Set(StepPlan.state.S.all.flatMap(s => s.full.map(e => e.id)))].sort();
async function link(open) {
  const I = ids(), at1 = new Map(I.map((x, i) => [x, i])), Q = K.printers(), pr = x => Q.findIndex(p => p.id === x), parts = l => l.filter(e => at1.has(e.id)).map(e => [at1.get(e.id), e.qty]), T0 = Math.min(now(), ...R.day.plates.map(p => p.start));
  const o = { v: 1, j: (came()[Project.now.id] || {}).j || Project.now.id, i: K.hash(I.join()).slice(0, 6), o: Math.max(0, pr(open)), r: K.rows().map(r => [r.bed, r.name, r.n, r.places, (r.units || []).slice(0, r.n).map(u => ({ ...u }))]), x: Q.map((p, i) => p.off ? i : -1).filter(i => i >= 0), w: R.me.when, g: R.me.goal, t: T0,
    p: R.day.plates.filter(p => p.state !== 'started').map(p => [p.no, pr(p.printer), p.start - T0, parts(p.parts)]),
    d: Printed.now.plates.filter(x => ['started', 'printed'].includes(x.state) && R.me.plates[x.id]).map(x => { const q = R.me.plates[x.id]; return [q.no, pr(x.printer), x.state === 'started' ? 1 : 0, Math.round((x.started || x.ended || 0) / 60000), parts(q.parts), q.title]; }) };
  return `${Project.link()}${Handover.KEY}${await Handover.pack(o)}`;
}
async function send() {
  const url = await link(id); try { if (Host.send) { await Host.send({ title: `What is printed: ${Project.title}`, url }); busy = 'Open it on the computer. Then the plan there knows what is printed.'; } else busy = await Host.copy(url) ? 'The link is copied. Open it on the computer.' : 'That did not work here.'; } catch (_) { return; } draw();
}
// the code on the computer
function show(at1) {
  if (!R.day || !R.day.final) { R.say('The plan is still getting better. Try again in a moment.'); return; } if (touch) { open(at1 || id); return; }
  R.sheet('At the printer', c => {
    let pr = at1 || (R.day.plates.find(p => p.uid === R.at) || { printer: K.printers()[0].id }).printer; const seg = make('div', 'seg st-seg'), code = make('div', 'st-code'), note = h('note', ''); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Which printer?');
    const draw2 = async () => { for (const b of seg.children) b.setAttribute('aria-pressed', String(b.dataset.v === pr)); const u = await link(pr); let M = null; try { M = QR.make(u, 'L'); } catch (_) { /* more than a code can hold */ } code.dataset.url = u; if (!M) { code.textContent = 'This project is too big for a code. Send yourself the link instead.'; return; } const n = M.length; code.innerHTML = `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="Code that opens this plan on your phone"><rect x="-4" y="-4" width="${n + 8}" height="${n + 8}" fill="#fff"/><path d="${M.map((l, y) => l.map((d, x) => d ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`; code.dataset.n = n; };
    for (const p of pages()) { const b = button('', p.name, () => { pr = p.id; draw2(); }); b.dataset.v = p.id; seg.append(b); }
    const copy = button('', 'Copy the link', async () => { note.textContent = await Host.copy(code.dataset.url) ? 'Copied. Send it to yourself.' : 'That did not work here.'; }), here = button('', 'Open it here', () => { c.closest('dialog').close(); open(pr); }), row = make('div', 'actions'); row.append(copy, here); note.setAttribute('role', 'status');
    const loose = R.day.plates.some(p => p.state !== 'started' && !p.filed), first = h('st-first', 'Get the print files first. Until then the plan can still change, and plates can get other numbers than the ones on your phone.'); if (loose && Host.files !== null) { first.append(' ', button('linkish', 'Get print files', () => { c.closest('dialog').close(); R.askFiles(); })); c.append(first); }
    c.append(h('', 'Point the camera of your phone at the code. You see what goes on this printer next, big enough to read beside it.'), seg, code, row, note, h('note', 'The phone gets the plan as it is now. What you tap there stays on the phone until you send it back; the page there has a button for that. The code has the names of your printers in it, so keep it for yourself.')); draw2();
  });
}
function open(pr) { if (pr) id = pr; over = null; busy = ''; shown = ''; if (!box.open) box.showModal(); draw(); top(); }
// ---------------------------------------------------------------- opened with such a link
const until = async f => { for (let i = 0; i < 1200; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 250)); } return false; };
function waiting(t) { if (!box.open) box.showModal(); who.replaceChildren(); draw1(Object.assign(make('h2', 'st-all', t), { id: 'st-name' })); }
async function arrive() {
  const { link: l, data } = Handover.got, o = await Handover.unpack(data); Handover.got = null; if (!await until(() => window.Workspace && Workspace.on !== undefined && Project.now && Project.now.items.length)) return;
  waiting('Getting your plan…'); const fail1 = t => { waiting(t); one.append(big('', 'Close', () => box.close(), 'x')); };
  let set; try { set = await LinkModel.open(() => Arrange.decode(l)); } catch (_) { set = null; } if (!o || !set) { fail1('This code cannot be opened. Make a new one on the computer.'); return; }
  // its own project is opened, a copy only on another device
  const has = x => Project.now.id === x || Project.list().some(k => k.id === x), go = x => { if (Project.now.id !== x) Project.open(Project.list().find(k => k.id === x).p); }, m = came(), home = has(o.j), old = Object.keys(m).find(k => m[k].j === o.j && m[k].l === l && has(k));
  if (home) go(o.j); else if (old) go(old); else { Project.openSet(set); m[Project.now.id] = { j: o.j, l }; gfd.store(CAME, JSON.stringify(m)); }
  // the printers: those of the computer. Somebody who has others here is asked
  const sig = r => JSON.stringify(r.map(x => [x.bed, x.name, x.n, x.places, (x.units || []).slice(0, x.n).map(u => u.name || '')])), rows = o.r.map(([bed, name, n, places, units], i) => ({ id: i + 1, bed, name, n, places, units })), had = K.rows();
  let use = home || !had.length || sig(had) === sig(rows); const same = had.length > 0 && use;
  if (!use) use = await new Promise(r => { draw1(Object.assign(make('h2', 'st-all', 'This phone knows other printers'), { id: 'st-name' }), h('', `The plan is for ${list(o.r.map(x => x[2] > 1 ? `${x[2]} × ${x[1]}` : (x[4][0] || {}).name || x[1]))}. Use them here from now on?`), big('primary', 'Yes, use them', () => r(true), 'yes'), big('', 'No, go back', () => r(false), 'no')); });
  if (!use) { box.close(); return; } waiting('Getting your plan…');
  if (!same) { K.me.rows = rows; Object.assign(R.me, { when: P.clean(o.w), goal: o.g }); }
  UI.show('Print'); if (!same) K.rowsChanged(); if (!await until(() => R.on && StepPlan.state.S && StepPlan.state.S.made && StepPlan.state.S.check && (R.day || !StepPlan.state.S.order.length))) { fail1('That took too long. Try the code once more.'); return; }
  const I = ids(), Q = K.printers(), back = l => l.map(([i, qty]) => ({ id: I[i], qty })).filter(e => e.id); if (K.hash(I.join()).slice(0, 6) !== o.i) { fail1('The project was changed since this link was made, or this page is of another version. Make a new code on the computer.'); return; }
  R.takeOver({ home, plates: o.p.map(([no, p, t, l]) => ({ no, printer: (Q[p] || Q[0]).id, bed: (Q[p] || Q[0]).bed, start: o.t + t, parts: back(l) })), done: o.d.map(([no, p, run, t, l, title]) => ({ no, printer: (Q[p] || Q[0]).id, bed: (Q[p] || Q[0]).bed, run: !!run, t: t * 60000, parts: back(l), title })) });
  await until(() => R.day && R.day.final); id = (Q[o.o] || Q[0]).id; if (touch) open(id); else { box.close(); R.say(home ? 'What is printed came over from the phone.' : 'This is the plan from your other device.'); }
}
box.querySelector('.st-x').addEventListener('click', () => box.close()); box.addEventListener('close', () => { shown = ''; over = null; });
// a finger sideways: the next printer. (The picture turns with a finger, so not there)
{ let s = null; const b = box.querySelector('.st-body'); b.addEventListener('touchstart', e => { s = e.touches.length === 1 && e.target !== pic ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  b.addEventListener('touchend', e => { if (!s) return; const t = e.changedTouches[0], x = t.clientX - s[0], y = t.clientY - s[1], Q = pages(), i = Q.findIndex(p => p.id === id) + (x < 0 ? 1 : -1); s = null; if (Math.abs(x) < 70 || Math.abs(y) > 45 || !Q[i]) return; over = null; busy = ''; id = Q[i].id; draw(); top(); }, { passive: true }); }
window.AtPrinter = { open, show, draw, link, get on() { return box.open; } };
Handover.on = arrive; if (Handover.got) arrive();
}
