// The page for standing at the printer: one printer, one plate, big enough to read at arm's length. A second face of the same plan (printroom.js): it plans nothing itself.
//   what comes next (number and name as in the file, its picture, which spools go where, which build plate) -> "I started it", if somebody wants to -> "Printed" -> what these parts are and where they go -> the next one
// Nothing has to be marked, nothing is late, nothing counts down. What is tapped on a phone is known on that phone only; the page says that, and offers the way to the computer: the same kind of link back (handover.js).
//   AtPrinter.open(printer id)   .show(): the code for the phone, or the page itself on a phone   .draw(): the plan changed
'use strict';
{
const K = PrintPlan.kit, P = PrintSched, R = PrintRoom, { exact, roughly, many, list, upper, span, dated, now, dot, fil, make, button } = R.words1, touch = matchMedia('(pointer:coarse)').matches;
const box = make('dialog'); box.id = 'stand'; box.setAttribute('aria-labelledby', 'st-name'); document.body.append(box);
box.innerHTML = '<div class="st-top"><div class="st-who" role="group" aria-label="Which printer?"></div><button type="button" class="st-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div><div class="st-body"><div class="st-one"></div></div><div class="st-bar"></div>';
const who = box.querySelector('.st-who'), one = box.querySelector('.st-one'), bar = box.querySelector('.st-bar'), pic = make('canvas'), view = PlatePics.view(pic); pic.className = 'st-pic'; pic.setAttribute('role', 'img');
let id = '', over = null, asking = false, shown = '', busy = '';      // over: the plate that was just taken off, { p, lit, world }
const pages = () => K.printers().filter(p => R.day && R.day.plates.some(x => x.printer === p.id) || !p.off), mine = () => R.day.plates.filter(p => p.printer === id), next = () => mine().filter(p => p.state !== 'started').sort((a, b) => a.start - b.start || a.no - b.no), running = () => mine().filter(p => p.state === 'started').sort((a, b) => a.start - b.start)[0];
// times are only as exact as they can be: to the half hour, and in words. (Rounded over midnight the day would be another one: then as it is)
const half = t => { const r = Math.round(t / 30) * 30; return P.dayOf(r) === P.dayOf(t) ? r : t; }, near = t => `${roughly(half(t))}, around ${R.words1.clock(half(t)).replace(':00', '')}`, at = t => !dated() ? '' : t <= now() + 20 ? 'whenever you like' : near(t), ready = p => p.end <= now() ? 'It should be ready' : p.end <= now() + 20 ? 'Ready soon' : `Probably ready ${near(p.end)}`;
const ground = () => { const u = K.unitOf(id); return u && u.plate || (Printers.get(u ? u.r.bed : '') ? '' : 'Textured PEI'); };
const h = (cls, text) => make('p', cls, text), draw1 = (kids, foot1) => { const b = box.querySelector('.st-body'), y = b.scrollTop, k = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.k : ''; one.replaceChildren(...kids.filter(Boolean)); bar.replaceChildren(...(foot1 || [])); bar.hidden = !bar.children.length; b.scrollTop = y; if (k) { const e = box.querySelector(`[data-k="${k}"]`); if (e) e.focus({ preventScroll: true }); } };
const big = (cls, text, f, k) => { const b = button(`st-big ${cls}`, text, f); b.dataset.k = k; return b; };
function title(kick, p) { const t = make('header', 'st-title'), n = make('b', 'st-no', String(p.no)), w = make('div'), name = R.titleOf(p), e = make('h2', name.length > 18 ? 'long' : '', name); e.id = 'st-name'; e.tabIndex = -1; w.append(h('st-kick', kick), e); t.append(n, w); return t; }
// what somebody has to do before this plate can start, in big rows; what is right already in one quiet line below. The first plate of a printer: nobody knows what is in it, so its build plate is in the rows too
function todo(p) {
  const w = make('section', 'st-todo'), l = make('ul', 'st-spools'), q = make('p', 'st-in'), put = new Set(p.load.map(x => x.code)), g = ground(), first = !Printed.now.plates.some(x => x.printer === id && x.state !== 'planned'), row = (cls, place, code, name, verb, more) => { const li = make('li', cls), t = make('span', 'st-fil', name); if (more) t.append(make('small', '', more)); li.append(make('b', '', verb), make('span', 'st-place', place), code ? dot(code) : make('i', 'st-plate'), t); l.append(li); };
  const from = c => { const y = p.load.find(z => z.code === c), o = y && y.from && y.from !== id && K.printers().find(z => z.id === y.from); return o ? `It is in ${o.name}` : y && y.left ? `The opened one with about ${y.left} g left` : ''; }, name = c => fil(c).label;
  w.setAttribute('aria-label', 'Before you start it');
  for (const o of p.takeOut || []) if (!p.fils.some(f => f.place === o.place)) row('out', String(o.place), o.code, name(o.code), 'Take out');
  const f1 = p.fils.slice().sort((a, b) => a.place - b.place); for (const f of f1) if (put.has(f.code)) row('put', String(f.place || ''), f.code, (p.load.find(l => l.code === f.code) || {}).fresh ? `a new spool of ${name(f.code)}` : name(f.code), 'Put in', from(f.code)); if (first && g) row('put', '', '', g, 'Build plate');
  const none = !l.children.length, had = f1.filter(f => !put.has(f.code)); q.append(make('b', '', none ? 'Nothing to change.' : 'Is in:'), ' '); had.forEach((f, i) => { const s = make('span'); s.append(dot(f.code), ` ${name(f.code)}${i < had.length - 1 || g && !first ? ',' : ''}`); q.append(s, ' '); }); if (g && !first) q.append(make('span', '', `${g} plate`.replace(/plate plate$/i, 'plate')));
  if (!none) w.append(l); if (none || had.length || g && !first) w.append(q); { const d = dry(p); if (d) w.append(d); } { const f = K.groundOf(id).fit; if (f && FitBoard.USED && p.fils.some(x => f(x.code))) w.append(h('st-may', 'Made for how this printer prints, with the numbers of its fit board.')); } return w;
}
// (a spool that will be empty before the plate is done)
const dry = p => p.runsOut ? h('st-dry', `A spool of ${fil(p.runsOut.code).label} may run empty on this plate. Have another one ready.`) : null;
function picture(p) { const f = make('figure', 'st-fig'); f.classList.add('of-plate'); f.append(pic); pic.setAttribute('aria-label', `Plate ${p.no}: ${p.parts.map(e => `${e.name}${e.qty > 1 ? ` ×${e.qty}` : ''}`).join(', ')}`); const k = 'p' + PlatePics.signOf(p, p.bed); if (shown !== k) { shown = k; view.plate(p, p.bed).then(ok => { f.hidden = !ok; }); } return f; }
function after(p) { const l = next().filter(x => x !== p), n = l[0]; return n ? h('st-next', `Then plate ${n.no}, ${R.titleOf(n)}${at(n.start) && n.start > now() + 20 ? `, ${at(n.start)}` : ''}.`) : h('st-next', 'After this one, everything for this printer is printed.'); }
function foot() {
  const d = make('footer', 'st-foot'), t = touch ? `What you tap here is kept on this ${Math.min(screen.width, screen.height) < 600 ? 'phone' : 'tablet'}. The computer does not know it by itself.` : 'What you tap here is kept in this browser.'; d.append(h('', t));
  if (touch) d.append(button('', 'Send it to the computer', send)); d.append(h('st-told', busy)); d.lastChild.setAttribute('role', 'status'); return d;
}
function draw() {
  if (!box.open || !R.day || asking) return; const Q = pages(); if (!Q.some(p => p.id === id)) id = (Q[0] || { id: '' }).id;
  who.replaceChildren(...(Q.length > 1 ? Q.map(p => { const b = button('', p.name, () => { over = null; asking = false; busy = ''; id = p.id; draw(); top(); }); b.setAttribute('aria-pressed', String(p.id === id)); return b; }) : [make('b', '', Q[0] ? Q[0].name : '')]));
  if (over) { finished(); return; } const run = running(), p = run || next()[0], name = (Q.find(q => q.id === id) || {}).name;
  if (!p) { shown = ''; draw1([Object.assign(make('h2', 'st-all', `Everything for ${name} is printed`), { id: 'st-name' }), h('st-next', R.day.count ? `The other printers have ${many(R.day.count, 'plate')} left.` : 'Enjoy it.'), foot()]); return; }
  if (run) { draw1([title(`On ${name}. ${ready(p)}`, p), dry(p), picture(p), after(p), wrong(p), foot()], [big('primary', 'Printed', () => done(p), 'done')]); return; }
  draw1([title(`Next on ${name}`, p), todo(p), picture(p), h('st-when', [`Prints ${span(p.minutes)}.`, dated() && p.start > now() + 20 ? `Planned for ${at(p.start)}.` : ''].filter(Boolean).join(' ')), after(p), h('st-may', 'Tapping is not needed for printing. It only keeps this page and the plan up to date.'), foot()],
    [big('primary', 'I started it', () => { R.begin(p); }, 'go'), big('', 'Printed', () => done(p), 'done')]);
}
const wrong = p => { const b = button('linkish', 'Something went wrong', () => { asking = true; const no = () => { asking = false; draw(); }, l = make('div', 'st-wrong'); l.append(make('h3', '', 'What went wrong?'), h('', 'It is printed again on another plate.')); for (const e of p.parts) l.append(big('', e.name, () => { asking = false; R.fail(p, [{ id: e.id, qty: 1 }]); draw(); }, 'w' + e.id)); l.append(big('', 'The whole plate', () => { asking = false; R.fail(p); draw(); }, 'wall')); draw1([title('Plate', p), l], [big('', 'Back', no, 'back')]); }); b.dataset.k = 'wrong'; return b; };
// (covers under the drawers: the supports in the file come off by hand)
const combs = p => { const l = p.parts.filter(e => StepPlan.state.S.all.some(x => x.full.some(y => y.id === e.id && y.subs.some(s => /_supports$/.test(s.part))))); return l.length ? h('st-combs', `${upper(list([...new Set(l.map(e => Where.bare(e.name)))]))}: break off the four combs of support. They come off by hand.`) : null; };
const top = () => { box.querySelector('.st-body').scrollTop = 0; const e = one.querySelector('h2'); if (e) e.focus({ preventScroll: true }); };
// ---------------------------------------------------------------- off the printer: what these parts are, and where they go
async function done(p) {
  const W = await PlatePics.cabinets(), s = W && PrintDay.spots(R.day, W), lit = s ? s.items[p.uid] || [] : [], goes = new Map();
  p.items.forEach((it, i) => { const st = R.stepOf(it.step), k = st ? R.nameOfStep(st) : 'Other parts', n = Where.bare((p.parts.find(e => e.id === it.id) || {}).name || ''), m = goes.get(k) || goes.set(k, new Map()).get(k); m.set(n, (m.get(n) || 0) + 1); });
  const steps = (p.for || []).map(f => R.stepOf(f.step)).filter(Boolean), full = steps.filter(x => !R.day.plates.some(y => y !== p && (y.for || []).some(g => g.step === x.key)));
  over = { p, lit: lit.filter(Boolean), was: s ? s.done : [], goes, full, builds: full.filter(x => StepPlan.kit.builds(x)) }; busy = ''; R.done(p); draw(); top();
}
function finished() {
  const { p, lit, was, goes, full, builds } = over, k = 'w' + p.uid, f = make('figure', 'st-fig'), n = next()[0]; f.append(pic); pic.setAttribute('aria-label', 'The cabinets. The parts of this plate have a blue line around them.');
  if (shown !== k) { shown = k; const hit = (l, ci, x) => l.some(s => s.ci === ci && s.test(x)), a = lit[0], mine1 = new Set(lit.map(s => s.ci)); view.world((ci, x) => lit.length && !mine1.has(ci) ? 'none' : hit(lit, ci, x) ? 'lit' : hit(was, ci, x) ? 'on' : 'ghost', a && !a.frame ? { ci: a.ci, k: a.k } : null, true); }
  const l = make('dl', 'st-goes'); for (const [t, m] of goes) l.append(make('dt', '', upper(t)), make('dd', '', [...m].map(([e, q]) => q > 1 ? `${e} ×${q}` : e).join(', ')));
  const map = window.PlaceMap && PlaceMap.can() ? button('linkish', 'Show it on the map', () => { const s = (p.for || []).map(f => R.stepOf(f.step)).find(Boolean); PlaceMap.open(s && s.place ? { id: s.place.replace(/#\d+$/, ''), k: s.kind === 'drawer' ? s.k : -1 } : null); }) : null;
  const how = builds.map(x => button('linkish', `Instructions: ${R.nameOfStep(x)}`, () => { box.close(); StepPlan.kit.how(x.key); }));
  draw1([title('Printed', p), h('st-full', full.length ? `${upper(list(full.map(x => R.nameOfStep(x))))}: all parts are printed.` : 'Keep these parts together. The rest comes with a later plate.'), combs(p), f, make('h3', '', 'Where they go'), l, map, ...how, n ? h('st-next', `Next: plate ${n.no}, ${R.titleOf(n)}${at(n.start) ? `, ${at(n.start)}` : ''}.`) : null, foot()], [big('primary', n ? `Next: plate ${n.no}` : 'Done', () => { over = null; draw(); top(); }, 'next')]);
}
// ---------------------------------------------------------------- to the phone, and back
// CAME: which project of the computer a project on this phone is. The computer knows its own one by it when the link comes back, however the design is written. MADE, on the computer: which cabinets a code was made for,
// the first, the second and so on: a phone gives them ids of its own
const CAME = 'gfd-stand-v1', MADE = 'gfd-stand-made-v1', read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (_) { return {}; } }, came = () => read(CAME), cabsNow = () => [...Project.now.cols.flat(), ...Project.now.own];
const ids = () => [...new Set(StepPlan.state.S.all.flatMap(s => s.full.map(e => e.id)))].sort(), pairs = l => { const m = new Map(); for (const e of l) if (e.qty > 0) m.set(e.id, (m.get(e.id) || 0) + e.qty); return [...m]; };
// (a joining key belongs to no single cabinet: -2)
// every plate that was printed or is printing, with all that is on it (f: and with the places of its good parts, for the way back)
const record = f => Printed.now.plates.filter(x => ['started', 'printed', 'failed'].includes(x.state) && x.key !== 'came').map(x => { const q = R.me.plates[x.id]; return f(x, q || { no: 0, title: x.title, parts: x.parts }, x.state === 'started', Math.round((x.started || x.ended || 0) / 60000)); });
// (y, in the link: where the cabinets of earlier codes for this project stand now. A phone that still has taps for one of those finds their places by it)
const moved = (cabs, c) => Object.fromEntries(Object.entries(read(MADE)).filter(([k, l]) => k !== c && l.some(x => cabs.includes(x))).slice(-5).map(([k, l]) => [k, l.map(x => cabs.indexOf(x))]));
async function link(open, back) {
  const I = ids(), at1 = new Map(I.map((x, i) => [x, i])), Q = K.printers(), pr = x => Math.max(0, Q.findIndex(p => p.id === x)), parts = l => pairs(l).filter(e => at1.has(e[0])).map(([e, n]) => [at1.get(e), n]), T0 = Math.min(now(), ...R.day.plates.map(p => p.start)), mine1 = came()[Project.now.id], cabs = cabsNow(), c = mine1 ? mine1.c : K.hash(cabs.join()).slice(0, 5);
  if (!mine1) { const m = read(MADE); delete m[c]; m[c] = cabs; gfd.store(MADE, JSON.stringify(Object.fromEntries(Object.entries(m).slice(-30)))); }
  const y = mine1 ? {} : moved(cabs, c), o = { v: 1, j: mine1 ? mine1.j : Project.now.id, c, ...(Object.keys(y).length ? { y } : {}), i: K.hash(I.join()).slice(0, 6), o: pr(open), r: K.rows().map(r => [r.bed, r.name, r.n, r.places, (r.units || []).slice(0, r.n).map(({ loaded, ...u }) => u)]), s: [Spools.now.list.map(s => [s.c, Math.round(s.g), s.p ? Q.findIndex(p => p.id === s.p) : -1, s.k]), Spools.now.empty], x: Q.map((p, i) => p.off ? i : -1).filter(i => i >= 0), w: R.me.when, g: R.me.goal, t: T0,
    p: R.day.plates.filter(p => p.state !== 'started').map(p => [p.no, pr(p.printer), p.start - T0, parts(p.parts)]),
    d: record((x, q, run, t) => { const sum = q.sum || (q.no && q.parts.some(e => !at1.has(e.id)) ? R.sumOf(q) : ''); return [q.no, pr(x.printer), run ? 1 : 0, t, parts(q.parts), q.title, ...(x.state === 'failed' || sum ? [parts(x.parts.map(e => ({ id: e.id, qty: e.failed || 0 }))), ...(sum ? [sum] : [])] : [])]; }) };
  // What counts here although it was printed for the design as it was before (a drawer has another color since: printed.js, recolored). The phone knows only the design as it is now: so it is told which parts are not needed any more
  { const have = new Map(); for (const x of Printed.now.plates) if (['started', 'printed', 'failed'].includes(x.state)) for (const e of x.parts) have.set(e.id, (have.get(e.id) || 0) + e.qty - (e.failed || 0)); const more = new Map(); for (const n of StepPlan.state.S.check.needs) more.set(n.id, (more.get(n.id) || 0) + n.printed + n.printing); const e = [...more].map(([k, n]) => [at1.get(k), n - (have.get(k) || 0)]).filter(e => e[0] !== undefined && e[1] > 0); if (e.length) o.e = e; const u = (R.me.used || {})[String(Project.now.id)]; if (u && u.length) o.u = u; }
  if (back) { const S = StepPlan.state.S.all, where = e => { const s = S.find(s => s.full.some(y => y.id === e.id) && String(s.place) === e.cab && (e.drawer < 0 || s.k === e.drawer)) || S.find(s => s.full.some(y => y.id === e.id)); return s ? R.nameOfStep(s) : ''; };
    o.b = record((x, q, run, t) => ({ no: q.no, pr: pr(x.printer), run, t, title: q.title, sum: q.sum, f: (q.fils || []).map(f => [f.code, f.place, Math.round((q.grams || {})[f.code] || 0)]), parts: pairs(q.parts), bad: pairs(x.parts.map(e => ({ id: e.id, qty: e.failed || 0 }))), places: x.parts.map(e => { const [cab, no] = String(e.cab || '').split('#'); return [e.id, e.qty - (e.failed || 0), cab ? cabs.indexOf(cab) : -2, no || '1', e.drawer, e.name, where(e)]; }).filter(e => e[1] > 0) })); }
  return `${Project.link()}${Handover.KEY}${await Handover.pack(o)}`;
}
async function send() {
  const url = await link(id, true); try { if (Host.send) { await Host.send({ title: `What is printed: ${Project.title}`, url }); busy = 'Open it on the computer. Then the plan there knows what is printed.'; } else busy = await Host.copy(url) ? 'The link is copied. Open it on the computer.' : 'That did not work here.'; } catch (_) { return; } draw();
}
// the code on the computer. MOST: the longest link in it, so that a phone can still read it from a screen (tests/atprinter_test.js)
const MOST = 1700;
function show(at1) {
  if (!PrintPlan.ready) { R.say('Choose your printer first.'); return; }
  if (!R.day || !R.day.final) { R.say('The plan is still getting better. Try again in a moment.'); return; } if (touch) { open(at1 || id); return; }
  R.hold(R.day.plates.filter(p => p.state !== 'started')); R.refresh();      // (from now on the plates here are the plates there)
  R.sheet('At the printer', c => {
    let pr = at1 || (R.day.plates.find(p => p.uid === R.at) || { printer: K.printers()[0].id }).printer; const seg = make('div', 'seg st-seg'), code = make('div', 'st-code'), note = h('note', ''); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Which printer?');
    const draw2 = async () => { for (const b of seg.children) b.setAttribute('aria-pressed', String(b.dataset.v === pr)); const u = await link(pr); let M = null; try { M = u.length <= MOST ? QR.make(u, 'L') : null; } catch (_) { /* more than a code can hold */ } code.dataset.url = u; if (!M) { code.textContent = 'This project is too big for a code. Send yourself the link instead.'; return; } const n = M.length; code.classList.toggle('many', n > 109); code.innerHTML = `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="Code that opens this plan on your phone"><rect x="-4" y="-4" width="${n + 8}" height="${n + 8}" fill="#fff"/><path d="${M.map((l, y) => l.map((d, x) => d ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`; code.dataset.n = n; };
    for (const p of pages()) { const b = button('', p.name, () => { pr = p.id; draw2(); }); b.dataset.v = p.id; seg.append(b); }
    const copy = button('', 'Copy the link', async () => { note.textContent = await Host.copy(code.dataset.url) ? 'Copied. Send it to yourself.' : 'That did not work here.'; }), here = button('', 'Open it here', () => { c.closest('dialog').close(); open(pr); }), row = make('div', 'actions'); row.append(copy, here); note.setAttribute('role', 'status');
    const loose = K.printers().some(p => { const f = R.fetched(p.id); return R.toPrint(p.id).length && (!f || f.other.length); }), first = h('st-first', 'The print files are not saved yet. '); if (loose && Host.files !== null) first.append(button('linkish', 'Get print files', () => { c.closest('dialog').close(); R.askFiles(); })); else first.hidden = true;
    c.append(h('', 'Point the camera of your phone at the code. You see what goes on this printer next, big enough to read beside it.'), seg, code, row, note, first, h('note', 'The phone gets this plan, with the same plate numbers. What you tap there stays on the phone until you send it back; the page there has a button for that. The code has the names of your printers in it, so keep it for yourself.')); draw2();
  });
}
function open(pr) { if (pr) id = pr; over = null; asking = false; busy = ''; shown = ''; if (!box.open) box.showModal(); draw(); top(); }
// ---------------------------------------------------------------- opened with such a link
// what was tapped on this phone in the copy k of a project, and did not come from the computer. As the way back has it, with the number of the cabinet in its project
function tapped(k) {
  const r = Printed.all.find(r => r.projects.includes(k)), p = Project.now.id === k ? Project.now : (Project.list().find(x => x.id === k) || {}).p; if (!r || !p) return []; const cabs = [...p.cols.flat(), ...(p.own || [])];
  return r.plates.filter(x => ['started', 'printed', 'failed'].includes(x.state) && R.me.plates[x.id] && R.me.plates[x.id].no && R.me.plates[x.id].came !== x.state).map(x => { const q = R.me.plates[x.id]; return { no: q.no, title: q.title, sum: q.sum, ...(q.fils || []).length ? { fils: q.fils, grams: q.grams } : {}, printer: x.printer, bed: q.bed, run: x.state === 'started', t: x.started && x.state === 'started' ? x.started : x.ended || 0, parts: pairs(q.parts).map(([id, qty]) => ({ id, qty })), bad: pairs(x.parts.map(e => ({ id: e.id, qty: e.failed || 0 }))).map(([id, qty]) => ({ id, qty })),
    places: x.parts.map(e => { const [cab, no] = String(e.cab || '').split('#'), i = p.items.find(i => i.id === cab); return { id: e.id, qty: e.qty - (e.failed || 0), at: cab ? cabs.indexOf(cab) : -2, copy: no || '1', drawer: e.drawer, name: e.name, where: i ? i.name || `Cabinet ${i.no}` : '' }; }).filter(e => e.qty > 0) }; });
}
const misfit = (c, l, t) => { const u = make('ul', 'st-rest'); for (const e of l) u.append(make('li', '', `${e.name}${e.qty > 1 ? ` ×${e.qty}` : ''}${e.where ? `, ${e.where}` : ''} (plate ${e.no})`)); c.append(h('', t), u); };
// the steps are there, and they are those of the project on the screen: for a moment after another one is opened they are not
const fresh = () => { const S = StepPlan.state.S, l = cabsNow(); return !!(S && S.made && S.check && (!S.all.length || S.all.some(s => l.includes(String(s.place).split('#')[0])))); };
// the print view for the project that was just opened. (It is told when somebody comes to it, not when it is there already)
const plan = () => { const there = UI.tab === 'Print'; UI.show('Print'); if (there) K.work(); };
const until = async f => { for (let i = 0; i < 1200; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 250)); } return false; };
function waiting(t) { asking = true; if (!box.open) box.showModal(); who.replaceChildren(); draw1([Object.assign(make('h2', 'st-all', t), { id: 'st-name' })]); }
async function arrive() {
  const { link: l, data } = Handover.got, o = await Handover.unpack(data); Handover.got = null; if (!await until(() => window.Workspace && Workspace.on !== undefined && Project.now && Project.now.items.length)) return;
  waiting('Getting your plan…'); const fail1 = t => { waiting(t); bar.append(big('', 'Close', () => box.close(), 'x')); bar.hidden = false; };
  let set; try { set = await LinkModel.open(() => Arrange.decode(l)); } catch (_) { set = null; } if (!o || !set) { fail1('This code cannot be opened. Make a new one on the computer.'); return; }
  // its own project is opened, a copy only on another device
  const has = x => Project.now.id === x || Project.list().some(k => k.id === x), go = x => { if (Project.now.id !== x) Project.open(Project.list().find(k => k.id === x).p); }, m = came(), home = has(o.j), old = Object.keys(m).find(k => m[k].j === o.j && m[k].l === l && has(k));
  // (a plan from before the design of today: its plates cannot be made here any more, only single parts)
  const mine = home ? Project.now.id === o.j ? Project.now : Project.list().find(k => k.id === o.j).p : Project.fromSet(set); if (mine && Project.older(mine)) { asking = false; box.close(); Spare.older({ p: mine, name: o.n || set.name, fresh: () => Project.open(mine, true) }); return; }
  // older copies on this phone, with taps that the computer may not have: they go along if it is known where their cabinets are now. If not, this person can send them first
  const late = home ? [] : Object.keys(m).filter(k => k !== old && m[k].j === o.j && !m[k].moved && has(k)).map(k => ({ k, l: tapped(k), y: m[k].c === o.c ? true : (o.y || {})[m[k].c] })).filter(x => x.l.length);
  for (const x of late.filter(x => !x.y)) { go(x.k); plan(); if (!await until(() => R.on && fresh() && R.day && R.day.final)) continue;
    await new Promise(r => { asking = true; const note = h('', ''); note.setAttribute('role', 'status'); draw1([Object.assign(make('h2', 'st-all', 'The computer may not know yet what you tapped here'), { id: 'st-name' }), h('', `${many(x.l.length, 'plate')} on this phone: ${list(x.l.map(q => String(q.no)))}. Send that first, then make a new code on the computer.`), note], [big('primary', 'Send it to the computer', async () => { await send(); note.textContent = busy; }, 'send'), big('', 'Go on without it', r, 'on')]); }); busy = ''; waiting('Getting your plan…'); }
  if (home) go(o.j); else if (old) { go(old); m[old].c = o.c; delete m[old].moved; gfd.store(CAME, JSON.stringify(m)); } else { Project.openSet(set); m[Project.now.id] = { j: o.j, l, c: o.c }; gfd.store(CAME, JSON.stringify(m)); }
  // the printers: those of the computer. Somebody who has others here is asked
  const sig = r => JSON.stringify(r.map(x => [x.bed, x.name, x.n, x.places, Array.from({ length: x.n }, (_, i) => ((x.units || [])[i] || {}).name || '')])), rows = o.r.map(([bed, name, n, places, units], i) => ({ id: i + 1, bed, name, n, places, units })), had = K.rows();
  let use = home || !had.length || sig(had) === sig(rows); const same = had.length > 0 && use;
  if (!use) use = await new Promise(r => { draw1([Object.assign(make('h2', 'st-all', 'This phone knows other printers'), { id: 'st-name' }), h('', `The plan is for ${list(o.r.map(x => x[2] > 1 ? `${x[2]} × ${x[1]}` : (x[4][0] || {}).name || x[1]))}. Use them here from now on?`)], [big('primary', 'Yes, use them', () => r(true), 'yes'), big('', 'No, go back', () => r(false), 'no')]); });
  if (!use) { box.close(); return; } waiting('Getting your plan…');
  if (!same) { K.me.rows = rows; Object.assign(R.me, { when: P.clean(o.w), goal: o.g }); }
  // (the spools as the computer knows them. s: [[filament, grams that left it, which printer, place]], used up ones; codes from before had them with the printers)
  if (!home) { const Q = K.printers(), s = Array.isArray(o.s) ? o.s : [o.r.flatMap((r, i) => (r[4] || []).flatMap((u, k) => (u.loaded || []).map((c, n) => [c, 0, o.r.slice(0, i).reduce((s, x) => s + x[2], 0) + k, n + 1])).filter(x => x[0])), {}], S = Spools.clean({ v: 1, list: s[0].map(([c, g, p, k], i) => ({ id: i + 1, c, g, p: (Q[p] || { id: '' }).id, k })), empty: s[1] }); if (S) Spools.set(S); }
  plan(); if (!same) K.rowsChanged(); if (!await until(() => R.on && fresh() && (R.day || !StepPlan.state.S.order.length))) { fail1('That took too long. Try the code once more.'); return; }
  const Q = K.printers(), who1 = p => ({ printer: (Q[p] || Q[0]).id, bed: (Q[p] || Q[0]).bed }), qty = l => l.map(([i, n]) => ({ id: i, qty: n }));
  if (home) {      // (took: what the plates took from the spools, for those that are not in the plan here any more)
    const took = f => (f || []).length ? { fils: f.map(([code, place]) => ({ code, place })), grams: Object.fromEntries(f.map(([c, , g]) => [c, g])) } : {}, cabs = read(MADE)[o.c] || cabsNow(), res = R.takeBack((o.b || []).map(q => ({ no: q.no, title: q.title, ...who1(q.pr), run: q.run, t: q.t * 60000, sum: q.sum, ...took(q.f), parts: qty(q.parts), bad: qty(q.bad), places: q.places.map(([i, n, c, k, drawer, name, where]) => ({ id: i, qty: n, cab: c === -2 ? '' : `${cabs[c] || ''}#${k}`, drawer, name, where })) })));
    await until(() => R.day && R.day.final); id = (Q[o.o] || Q[0]).id; if (touch) { open(id); return; } box.close(); R.say(res.n ? 'What is printed came over from the phone.' : 'Nothing new came from the phone.');
    if (res.rest.length) R.sheet('From your phone', c => misfit(c, res.rest, 'The design was changed after the code was made. What is still the same counts as printed. These parts were printed too, but they do not fit the design any more, so they do not count:')); return;
  }
  const I = ids(); if (K.hash(I.join()).slice(0, 6) !== o.i) { fail1('This page is another version than the one on the computer. Reload both and make a new code.'); return; }
  const back = l => (l || []).map(([i, n]) => ({ id: I[i], qty: n })).filter(e => e.id);
  R.takeOver({ used: o.u || [], more: back(o.e), plates: o.p.map(([no, p, t, l]) => ({ no, ...who1(p), start: o.t + t, parts: back(l) })), done: o.d.map(([no, p, run, t, l, title, bad, sum]) => ({ no, ...who1(p), run: !!run, t: t * 60000, parts: back(l), title, bad: back(bad), sum })) });
  await until(() => R.day && R.day.final); const got = { n: 0, rest: [] }, mine2 = cabsNow();
  for (const x of late.filter(x => x.y)) { const r = R.takeBack(x.l.map(q => ({ ...q, places: q.places.map(e => ({ ...e, cab: e.at === -2 ? '' : `${mine2[x.y === true ? e.at : x.y[e.at]] || ''}#${e.copy}` })) })), true); got.n += r.n; got.rest.push(...r.rest); const m2 = came(); m2[x.k].moved = 1; gfd.store(CAME, JSON.stringify(m2)); await until(() => R.day && R.day.final); }
  id = (Q[o.o] || Q[0]).id; if (touch) open(id);
  if (got.n || got.rest.length) R.sheet('What you tapped before', c => { const t = 'What you tapped on this phone before is in the new plan too. The computer does not know it yet.'; if (got.n) c.append(h('', t)); if (got.rest.length) misfit(c, got.rest, 'These parts were printed, but they do not fit the changed design, so they do not count:'); const note = h('note', ''); note.setAttribute('role', 'status'); if (touch && got.n) c.append(button('primary', 'Send it to the computer', async () => { await send(); note.textContent = busy; }), note); });
  if (touch) return; else { box.close(); R.say('This is the plan from your other device.'); }
}
box.querySelector('.st-x').addEventListener('click', () => box.close()); box.addEventListener('close', () => { shown = ''; over = null; asking = false; });
// a finger sideways: the next printer. (The picture turns with a finger, so not there)
{ let s = null; const b = box.querySelector('.st-body'); b.addEventListener('touchstart', e => { s = e.touches.length === 1 && e.target !== pic ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  b.addEventListener('touchend', e => { if (!s) return; const t = e.changedTouches[0], x = t.clientX - s[0], y = t.clientY - s[1], Q = pages(), i = Q.findIndex(p => p.id === id) + (x < 0 ? 1 : -1); s = null; if (Math.abs(x) < 70 || Math.abs(y) > 45 || !Q[i]) return; over = null; asking = false; busy = ''; id = Q[i].id; draw(); top(); }, { passive: true }); }
window.AtPrinter = { open, show, draw, link, get on() { return box.open; }, get busy() { return coming > 0; } };
let coming = 0; const come = () => { coming++; arrive().finally(() => { coming--; }); }; Handover.on = come; if (Handover.got) come();
}
