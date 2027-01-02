// The print plan in words, from the very same plan as the timeline (printroom.js: PrintRoom.day), so both always say the same: what to do at each walk to the printers, or drawer by drawer;
// what to buy; ideas that make it faster, with what each one gains; and all of it on paper.
//   PrintList.draw()
'use strict';
{
const R = window.PrintRoom, W = R.words1, { make, button, many, list, span, upper, dot, fil } = W, K = PrintPlan.kit, G = window.gfd, SK = StepPlan.kit, el = document.getElementById('rm-list'), P = PrintSched;
let by = 'time', ideas = [], asked = null, looking = false, last = '';
const h3 = (t, note) => [make('h3', '', t), ...(note ? [make('p', 'note', note)] : [])], K1 = (e, k) => { e.dataset.k = k; return e; }, nameOf = id => (K.printers().find(p => p.id === id) || { name: 'A printer that is gone' }).name, weight = g => PlanView.kilos(g);
const spot = (id, no) => { const p = K.printers().find(q => q.id === id); return !p || p.hand || p.places < 2 ? '' : no > p.places ? ' on the outside holder' : ` in place ${no}`; };

// ---------------------------------------------------------------- what there is to do, one walk after the other. Also for paper
function walks() {
  const d = R.day, plate = u => d.plates.find(p => p.uid === u), one = p => ({ p, out: (p.takeOut || []).filter(o => !(p.load || []).some(l => l.code === o.code && l.place === o.place)).map(o => o.code), load: p.load || [] });      // (a new spool of the same color in the same place is one thing to do, not two)
  if (!W.dated()) return [{ title: 'One plate after the other', at: 0, take: [], start: d.plates.filter(p => p.state !== 'started').map(one) }];
  const T = d.trips.map(t => ({ title: `${W.tripName(t)}, ${W.clock(t.from)}`, at: t.from, take: t.take.map(plate).filter(Boolean), start: t.uids.map(plate).filter(p => p && p.state !== 'started').map(one) })), run = d.plates.filter(p => p.state === 'started');
  return [...(run.length ? [{ title: 'Printing now', at: 0, take: [], start: [], run }] : []), ...T];
}
const loads = x => [...x.out.map(c => `Take out ${fil(c).label}.`), ...x.load.map(l => `Put in ${l.fresh ? 'a new spool of ' : ''}${fil(l.code).label}${spot(x.p.printer, l.place)}${l.from ? `, from ${nameOf(l.from)}` : l.left ? `, the opened spool with about ${l.left} g left` : ''}.`), ...(x.p.runsOut ? [`A spool of ${fil(x.p.runsOut.code).label} may run empty. Have another one ready.`] : [])];
const parts = p => p.parts.map(e => `${e.name}${e.qty > 1 ? ` ×${e.qty}` : ''}`).join(', ');
function row(p, extra = []) {
  const li = make('li', 'rl-plate'), pic = K1(button('rm-pic', undefined, () => { R.go(p.uid); R.words(false); }, `Plate ${p.no}: show it`), 'see' + p.uid), t = make('div'); PlatePics.thumb(p, p.bed).then(u => { if (u) pic.style.backgroundImage = `url(${u})`; }).catch(() => {});
  t.append(make('b', '', `Plate ${p.no}: ${R.titleOf(p)}`), make('small', '', `${R.printerOf(p)}, ${span(p.minutes)}${W.dated() ? `. ${p.state === 'started' ? (p.end <= W.now() ? 'Should be ready' : `Done ${W.exact(p.end)}`) : `Starts ${W.clock(p.start)}, done ${W.exact(p.end)}`}` : ''}`), ...extra.map(x => make('p', '', x)), make('p', 'note', parts(p))); const c = R.colorsOf(p); if (c) t.append(make('p', 'note', c));
  const b = K1(button('', 'Printed', () => { R.done(p); }, `Plate ${p.no} is printed`), 'done' + p.uid); li.append(pic, t, b); return li;
}
function time() {
  return walks().filter(w => w.take.length || w.start.length || w.run).map(w => { const s = make('section', 'rl-walk'), o = make('ol', 'rl-plates'); s.append(make('h4', '', w.title)); if (w.take.length) s.append(make('p', '', `Take off ${w.take.length > 1 ? 'plates' : 'plate'} ${list(w.take.map(p => `${p.no} (${R.printerOf(p)})`))}.`));
    for (const p of w.run || []) o.append(row(p)); for (const x of w.start) o.append(row(x.p, loads(x))); if (o.children.length) s.append(o); return s; });
}

// ---------------------------------------------------------------- drawer by drawer: the steps, their order, and what one leaves out
const act = (what, k, more = {}) => { SK.act(what, { k, ...more }); R.refresh1(); };
function steps() {
  const d = R.day, S = StepPlan.state.S, out = [], open = S.order.filter(s => s.parts.length || d.plates.some(p => p.state === 'started' && (p.for || []).some(f => f.step === s.key))), o = make('ol', 'rl-steps'), at = k => S.open.findIndex(x => x.key === k);
  const cab = S.open.findIndex(s => s.kind === 'frame'), first = make('div', 'rl-do'); if (cab > 0 && S.open[0].kind !== 'base') first.append(K1(button('', 'Print the cabinet first', () => act('cabinet')), 'cabinet')); if (StepPlan.state.job.order.length) first.append(K1(button('linkish', 'Back to the usual order', () => act('usual')), 'usual')); if (first.children.length) out.push(first);
  open.forEach((s, n) => {
    const li = make('li'), L = d.plates.filter(p => (p.for || []).some(f => f.step === s.key)), r = (d.raw.milestones || []).find(m => m.step === s.key), i = at(s.key), b = make('div', 'rl-do'); li.append(make('b', '', s.title + (s.of && s.kind !== 'frame' && !s.own ? ` (${s.of})` : '')), make('small', '', `${s.had ? 'Partly printed. ' : ''}${W.dated() && r && r.at !== null ? `Ready ${W.roughly(r.at + P.SINCE)}.` : ''}`));
    const pl = make('p', 'rl-on'); L.forEach(p => pl.append(K1(button('linkish', `Plate ${p.no}`, () => { R.go(p.uid); R.words(false); }), s.key + p.uid))); li.append(pl); if (i >= 0) li.append(make('p', 'note', SK.after(s, i)));
    if (i >= 0) for (const [d1, t] of [[-1, 'Sooner'], [1, 'Later']]) if (Steps.movable(S.open, i, d1)) b.append(K1(button('', t, () => act('move', s.key, { by: d1 }), `${t}: ${s.title}`), t + s.key)); if (SK.builds(s)) b.append(K1(button('', 'Instructions', () => SK.how(s.key), `Instructions: ${s.title}`), 'how' + s.key)); if (s.kind !== 'frame' && i >= 0) b.append(K1(button('linkish', 'Leave this one out', () => act('skip', s.key), `Leave this one out: ${s.title}`), 'skip' + s.key)); li.append(b); o.append(li);
  }); if (open.length) out.push(o);
  if (S.left.length) { const u = make('ul', 'rl-rows'); for (const s of S.left) { const li = make('li'); li.append(make('span', '', s.title), K1(button('', 'Print it after all', () => act('back', s.key), `Print it after all: ${s.title}`), 'back' + s.key)); u.append(li); } out.push(make('h4', '', 'Left out'), u); }
  const had = S.all.filter(s => !open.includes(s) && !S.left.some(x => x.key === s.key) && s.full.length); if (had.length) { const u = make('ul', 'rl-rows'); for (const s of had) { const li = make('li'); li.append(make('span', 'ok', s.title)); if (SK.builds(s)) li.append(K1(button('', 'Instructions', () => SK.how(s.key), `Instructions: ${s.title}`), 'how' + s.key)); u.append(li); } out.push(make('h4', '', 'Printed'), u); }
  return out;
}

// ---------------------------------------------------------------- filament: what the plates that are not started need
const need = () => { const g = {}; for (const p of R.day.plates) if (p.state !== 'started') for (const [c, n] of Object.entries(p.grams)) g[c] = (g[c] || 0) + n; return Object.entries(g).sort((a, b) => b[1] - a[1]).map(([c, n]) => { const f = fil(c), s = K.short(c, n), at = new Set(R.day.plates.filter(p => p.state !== 'started' && p.codes.includes(c)).map(p => p.printer)); return { c, g: n, no: f.brand === undefined ? f.code : f.sku || '', spools: Math.max(1, s.need), buy: s.more, at: at.size }; }); };
function filament() {
  const u = make('ul', 'rl-fil'), L = need(), all = L.reduce((a, x) => a + x.g, 0);
  for (const x of L) { const li = make('li'), t = make('div'), have = K.owned(x.c), s = K.stepper(`Spools of ${fil(x.c).label} you have`, have, 0, 99, n => { K.setSpools(x.c, n); R.refresh1(); }, 'you have'); t.append(make('b', '', fil(x.c).label), make('small', '', [x.no, weight(x.g), `needs ${many(x.spools, 'spool')}`].filter(Boolean).join(', '))); if (x.buy) t.append(make('small', 'buy', `${many(x.buy, 'more spool')} to buy`)); li.append(dot(x.c), t, s); u.append(li); }
  return [...h3('Filament', `${weight(all)} in all. A spool can only be in one printer at a time, so more spools can also make it faster.`), u];
}

// ---------------------------------------------------------------- ideas: the plan is made again with each, and only what helps is shown
const inPlan = c => R.day.plates.some(p => p.state !== 'started' && p.codes.includes(c));
function tries() {
  const I = PrintDay.question, out = [], me = R.me, w = me.when;
  for (const p of I.printers) if (p.off && (K.unitOf(p.id).nozzle || K.NOZZLE) === K.NOZZLE) out.push({ text: `Use ${p.name} too`, change: { printers: I.printers.map(q => q.id === p.id ? { ...q, off: false } : q) }, yes: () => K.setOff(p.id, false) });
  for (const x of need().slice(0, 6)) { const n = K.owned(x.c); out.push({ text: `One more spool of ${fil(x.c).label}`, act: 'I have one more', change: { spools: { ...I.spools, [x.c]: n + 1 }, empty: { ...I.empty, [x.c]: 0 } }, yes: () => K.setSpools(x.c, n + 1) }); }
  const names = I.parts.some(p => p.subs.some(s => s.words && s.fil !== p.body)); if (names) out.push({ text: 'Engrave the names of the parts instead of printing them in color', note: 'Changes how the parts look.', act: 'Engrave them', change: { look: { names: 'engraved' } }, design: true, yes: engrave });
  if (w.mode === 'ends') { const v = { ...w, week: [...w.week.slice(0, 1), [720, 780], ...w.week.slice(1)] }; if (w.week.length < 3) out.push({ text: 'Change plates at noon on weekdays too', act: 'I can do that', change: { when: P.plan(v) }, yes: () => { me.when = P.clean(v); } }); }
  if (w.mode === 'once') out.push({ text: 'Change plates in the morning and in the evening', act: 'I can do that', change: { when: P.plan({ ...w, mode: 'ends' }) }, yes: () => { me.when = P.clean({ ...w, mode: 'ends' }); } });
  return out;
}
const marks = get => get('assembly_marks') && get('joint_marks') === 'color';
function engrave() { Project.change(q => { for (const i of q.items) { const get = Project.facts(i.id).get; if (marks(get)) i.state = { ...i.state, params: { ...i.state.params, joint_marks: 'engraved', lever_marks: Paint.leverInk(get) ? 'color' : 'none' } }; } }, 'The names are engraved now.'); }
async function think() {
  const r = R.day.raw; if (asked === r) return; asked = r; ideas = []; looking = true; show();
  // plates that have a file stay as they are: what planning them again would gain by itself is not the merit of a spool
  const s = r.stats, base = R.day.plates.some(p => p.filed) ? await PrintDay.whatIf({ added: { none: 0 } }) : null, L = tries(), b0 = base || { sooner: 0, plates: s.plates, trips: s.trips }; if (asked !== r) return; const weigh = (t, x, b) => { const plates = b.plates - x.plates, trips = b.trips - x.trips, sooner = x.sooner - b.sooner, gain = sooner + 45 * plates + 30 * trips; if (x.unplaced <= r.unplaced.length && gain >= 90 && sooner > -120) { ideas.push({ ...t, x, sooner, plates, trips, gain }); ideas.sort((a, b) => b.gain - a.gain); show(); } };
  if (base) weigh({ text: 'Plan the plates that have a file again', act: 'Plan again', note: 'You need new files then.', yes: () => {} }, base, { sooner: 0, plates: s.plates, trips: s.trips });
  for (const t of L) { const x = await PrintDay.whatIf(t.change); if (asked !== r) return; if (x) weigh(t, x, b0); }
  looking = false; show();
}
const gains = i => [i.sooner >= 45 && W.dated() ? `all printed ${span(i.sooner)} sooner` : i.sooner <= -45 && W.dated() ? `all printed ${span(-i.sooner)} later` : '', i.plates > 0 ? `${many(i.plates, 'plate')} fewer` : '', i.trips > 0 && W.dated() ? `${many(i.trips, 'walk')} to the printers fewer` : ''].filter(Boolean);
function show() {
  const box = el.querySelector('.rl-ideas'); if (!box) return; const o = make('ul', 'rl-rows'); for (const i of ideas.slice(0, 5)) { const li = make('li'), t = make('div'); t.append(make('b', '', i.text), make('small', 'gain', upper(list(gains(i))) + '.'), ...(i.note ? [make('small', '', i.note)] : [])); li.append(t, K1(button('', i.act || 'Do it', () => { const p = i.design ? null : i.x.plan; R.unfile(); i.yes(); if (p) PrintDay.adopt(p); asked = null; R.refresh1(); }, `${i.act || 'Do it'}: ${i.text}`), 'idea' + i.text)); o.append(li); }
  box.replaceChildren(...(ideas.length ? [o] : []), ...(looking ? [make('p', 'note', 'Looking for ways to be faster…')] : ideas.length ? [] : [make('p', 'note', 'Nothing would make it much faster.')]));
}

// ---------------------------------------------------------------- on paper
let paper = null;
function print() {
  const d = R.day; if (!paper) { paper = make('div', 'pv-paper'); document.body.append(paper); } const box = () => make('span', 'pv-box'), tr = (...c) => { const r = make('tr'); r.append(...c.map(x => { const t = make('td'); t.append(...[x].flat()); return t; })); return r; }, table = (cls, head, rows) => { const t = make('table', cls), b = make('tbody'); if (head) { const h = make('thead'), r = make('tr'); r.append(...head.map(x => { const e = make('th', '', x); e.scope = 'col'; return e; })); h.append(r); t.append(h); } b.append(...rows); t.append(b); return t; };
  const kids = [make('h1', '', `Print plan: ${Project.title}`), make('p', '', R.head), make('h2', '', 'Filament'), table('pv-ready', null, need().map(x => tr(box(), fil(x.c).label, x.no, many(x.spools, 'spool'), weight(x.g)))), make('h2', '', 'What to do')];
  for (const w of walks()) { if (!w.take.length && !w.start.length) continue; kids.push(make('p', '', '')); const h = make('p'); h.append(make('b', '', w.title)); kids.push(h); if (w.take.length) kids.push(make('p', '', `Take off ${list(w.take.map(p => `plate ${p.no} (${R.printerOf(p)})`))}.`)); kids.push(table('pv-steps', null, w.start.map(x => tr(box(), [make('b', '', `${R.printerOf(x.p)}: plate ${x.p.no}`), make('br'), `${R.titleOf(x.p)}, ${span(x.p.minutes)}${W.dated() ? `, done ${W.exact(x.p.end)}` : ''}`], [...loads(x).flatMap(t => [t, make('br')]), parts(x.p)])))); }
  paper.replaceChildren(...kids); paper.classList.add('on'); addEventListener('afterprint', () => paper.classList.remove('on'), { once: true }); window.print();
}

function draw(tick) {
  const d = R.day; if (el.hidden || !d) return; const key = JSON.stringify([by, d.final, d.plates.map(p => [p.uid, p.no, p.start, p.state]), StepPlan.state.job && StepPlan.state.job.skip, K.printers(), K.me.spools, Spools.plan(Spools.now)]); if (tick && key === last) return; last = key;
  const had = el.contains(document.activeElement) ? document.activeElement.dataset.k : '', top = el.scrollTop, seg = make('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'In which order'); for (const [k, t] of [['time', 'By time'], ['steps', 'By drawer']]) { const b = K1(button('', t, () => { by = k; draw(); }), 'by' + k); b.setAttribute('aria-pressed', String(by === k)); seg.append(b); }
  const a = make('div', 'rl-main'), b = make('div', 'rl-side'), id = make('div', 'rl-ideas'); a.append(seg, ...(d.count ? by === 'time' ? time() : steps() : steps())); if (d.count) b.append(...h3('Ideas to make it faster'), id, ...filament()); b.append(K1(button('', 'Print this plan on paper', print), 'paper')); el.replaceChildren(a, b); el.scrollTop = top;
  if (had) { const e = [...el.querySelectorAll('[data-k]')].find(x => x.dataset.k === had && !x.disabled); if (e) e.focus({ preventScroll: true }); } if (d.count && d.final) { if (asked === d.raw) show(); else think(); } else if (d.count) { looking = true; show(); }
}
window.PrintList = { draw, get ideas() { return ideas; }, get looking() { return looking; }, print, walks, need };
}
