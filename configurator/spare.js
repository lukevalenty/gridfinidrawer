// ONE SPARE PART. Somebody scans the code on the back of a cabinet, opens a link, a file or a saved project, and needs one part of it again: pick it by its name, get a print file for the printer one has now.
// A cabinet of an older design gets its part from that design, which the page keeps for that (released.js). The design on the screen is not touched, and nothing of an older one gets into it.
//   Spare.open({ cabs, id, k })     the parts of these cabinets; id, k: the one to begin with (k: a drawer, counted from below; -1: the cabinet itself). cabs: [{ id, no, name, o }], o: a design object of any age
//   Spare.project(p, at)            the same for a project. Without one: the one on the screen. at: { id, k }
//   Spare.design(d)                 the same for a design that came in a link
//   SparePart.open(id, all)        for "Something broke?" (repair.js): the parts that have to be printed again are picked already. id: a part as in Plater.partsPlan, with its drawer: 'cabinet_top', 'drawer_face@2', 'labels@1',
//                                  'tpu_feet' (where the feet are printed into the bottom: a foot to push in). all: every part that is printed together with it, [id] or more
//   Spare.older({ p | d, name, fresh, here, steps })     made with an earlier design: a spare part, or a new cabinet? fresh(): makes the new one. here: the new one is on the screen already. steps: it came from printed instructions
'use strict';
{
const G = window.gfd, NOW = ShareCode.NOW, make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, f) => { const b = make('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
const isOwn = o => !!((o || {}).params || {}).only_bins, madeWith = ShareCode.madeWith;

// ---------------------------------------------------------------- which cabinets
// (a cabinet that stands on another one has no floor base)
const cabsOf = p => p.cols.flatMap(c => c.map((id, row) => { const i = p.items.find(x => x.id === id), o = { ...i.state, name: i.name }; return { id, no: i.no, name: i.name, o: row ? { ...o, params: { ...o.params, floor_base: 'none' } } : o }; })).sort((a, b) => a.no - b.no);
const numberIn = d => { const n = (d.params || {}).cabinet_number; return Number.isInteger(n) && n > 0 ? n : 1; };
const project = (p, at = {}) => { if (!p) { Project.sync(); p = Project.now; } open({ cabs: cabsOf(p), id: p.active, ...at }); };
const design = d => open({ cabs: [{ id: 'one', no: numberIn(d), name: d.name || '', o: d }], id: 'one' });

// ---------------------------------------------------------------- the question
const ask = make('dialog'); ask.id = 'olderbox'; ask.setAttribute('aria-labelledby', 'ol-title'); document.body.append(ask);
function older({ p, d, name, fresh, here, steps }) {
  const way = (id, icon, t, s, f) => { const b = button('way1', undefined, () => { ask.close(); f(); }), w = make('span'); b.id = id; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`; w.append(make('b', '', t), make('small', '', s)); b.append(w); return b; };
  const many = p && p.cols.flat().length > 1, it = many ? 'These cabinets were' : 'This cabinet was', head = make('div', 'dhead'), body = make('div', 'dbody'), h = make('h2', '', name || (p ? p.name || p.items[0].name : d.name) || (many ? 'Your cabinets' : 'Your cabinet')); h.id = 'ol-title'; head.append(h);
  const ways = make('div', 'ways'), say = make('p', '', here ? `${it} made with an earlier design, and new parts do not fit ${many ? 'them' : 'it'}. What do you need?` : `${it} made with an earlier design. New parts do not fit ${many ? 'them' : 'it'}. What do you need?`);
  ways.append(way('ol-spare', '<path d="M14 4a5 5 0 0 0-5.500 6.500L3 16l5 5 5.500-5.500A5 5 0 0 0 20 10l-3 3-3-1-1-3 3-3z"/>', 'One part again', many ? 'It fits the cabinets you have' : 'It fits the cabinet you have', () => p ? project(p) : design(d)),
    way('ol-new', '<path d="M4 20V4h16v16zM4 9.300h16M4 14.600h16M10.500 6.700h3M10.500 12h3M10.500 17.300h3"/>', here ? 'Go on designing' : many ? 'New cabinets' : 'A new cabinet', here ? 'With today’s design, for new prints' : 'Like this one, with today’s design', () => { if (fresh) fresh(); }));
  body.append(say, ways); if (steps) body.append(make('p', 'note', 'Your printed steps are still the right ones for this cabinet.')); if (p && here) body.append(make('p', 'note', 'You find the old one under My projects.'));
  if (!here) { const a = make('div', 'actions'); a.append(button('', 'Not now', () => ask.close())); body.append(a); }
  ask.replaceChildren(head, body); if (!ask.open) ask.showModal(); ways.firstChild.focus({ preventScroll: true });
}

// ---------------------------------------------------------------- the part
const box = make('dialog'); box.id = 'sparebox'; box.setAttribute('aria-labelledby', 'sp-title'); document.body.append(box);
box.innerHTML = '<div class="dhead"><h2 id="sp-title">Which part do you need?</h2><button type="button" id="sp-close">Close</button></div><div class="sp-body"><div class="sp-left"><div class="sp-cabs" role="group" aria-label="Which cabinet"></div><div class="sp-pic" role="group" aria-label="Which drawer, or the cabinet around it"></div></div><div class="sp-right"><h3 class="sp-of"></h3><div class="sp-list" role="group"></div></div></div><div class="sp-foot"><button type="button" class="sp-printer"></button><button type="button" class="primary sp-go">Get the print file</button><p class="sp-say" role="status"></p></div>';
const q = s => box.querySelector(s), say = t => { q('.sp-say').textContent = t; };
let J = null, turn = 0, working = false;             // J: { cabs, cab, k, bed, R, C, chosen: Map(key -> part) }
const keyOf = (cab, k, p) => JSON.stringify([cab.id, k, p.e.part, p.e.drawer, p.e.over || '', p.name]);
const nameOf = c => c.name || `Cabinet ${c.no}`;
async function open({ cabs, id, k, want = [] }) {
  J = { cabs, cab: cabs.find(c => c.id === id) || cabs[0], k: k === undefined ? null : k, bed: Project.mine || '', chosen: new Map(), C: new Map() }; say(''); q('.sp-pic').replaceChildren(); q('.sp-list').replaceChildren(); q('.sp-of').textContent = ''; if (!box.open) box.showModal(); J.want = want; await show();
}
const PART = /^(labels|bin|handles|base_foot)/, same = (id, part) => part === id || PART.test(id) && (part || '').startsWith(PART.exec(id)[0]) && !/^bin_labels/.test(id + part);
function pickFirst(C) {
  for (const w of J.want) { const [part, at] = w.split('@'), k = at === undefined ? -1 : +at, P = [...C.places.filter(p => p.k === k), ...(at === undefined ? C.places.filter(p => p.k !== k) : [])], p = P.find(p => p.parts.some(x => same(part, x.e.part))); if (!p) continue;
    const x = p.parts.find(x => x.e.part === part) || p.parts.find(x => same(part, x.e.part)), key = keyOf(J.cab, p.k, x); if (J.k === null) J.k = p.k; if (!/^bin/.test(part)) J.chosen.set(key, { cab: J.cab, k: p.k, key, words: x.words }); }      // (which bin it is, only they know: the drawer is open at its bins)
  J.want = [];
}
// a cabinet with all its parts, for the printer that is picked
async function ready(c) {
  // (a code or a link has no pictures. If this device knows the cabinet, it has them: artwork.js)
  if (window.Artwork) c.o = Artwork.recall(c.o);
  const key = c.id + J.bed; if (J.C.has(key)) return J.C.get(key); const n = madeWith(c.o), R = n < NOW ? await Released.load(n) : Released.now(G.files), D = G.design, bed = J.bed || c.o.bed || 'h3c';
  await LinkModel.load().catch(() => {});      // (the code on the back is the shortest there is)
  const o = n < NOW ? c.o : D.write({ ...D.read(c.o), name: '' }), code = (_, bare) => ShareCode.encode(D.asMade({ ...o, name: '', ...(bare && o.paint && o.paint.theme ? { paint: { ...o.paint, theme: undefined } } : {}) }, '', c.no, true));      // (bare: a code that would not fit the back stands there without the theme, as on the cabinet: app.js, onBack)
  const C = { R, old: n < NOW, paint: D.read(c.o, Fit.know(J.bed) ? J.bed : undefined).paint, ...Released.cabinet(R, o, bed, { beds: Fit.BEDS, colorFits: Fit.colorFits, feetIn: Fit.feetIn, code, no: c.no, many: J.cabs.length > 1, bare: Where.bare, worded: Where.worded }) }; J.C.set(key, C); return C;
}
async function show() {
  const me = ++turn, c = J.cab; draw1(); let C; if (!J.C.has(c.id + J.bed)) say('One moment…');
  try { C = await ready(c); } catch (e) { console.error(e); if (me === turn) say(navigator.onLine === false || /fetch|load|\d{3}$/i.test(e.message) ? 'This did not load. Check your internet connection, then try again.' : 'The parts of this cabinet could not be found.'); return; }
  if (me !== turn) return; if (!working) say(''); if (J.want.length) pickFirst(C); if (J.k === null || !C.places.some(p => p.k === J.k)) J.k = C.places[0].k; picture(C); list(C); foot();
}
// the buttons for several cabinets, and the printer
function draw1() {
  const L = q('.sp-cabs'); L.hidden = J.cabs.length < 2; L.replaceChildren(...(J.cabs.length < 2 ? [] : J.cabs.map(c => { const b = button('', c.name ? `${c.no}: ${c.name}` : `Cabinet ${c.no}`, () => { J.cab = c; J.k = null; show(); }); b.setAttribute('aria-pressed', String(c === J.cab)); return b; }))); foot();
}
function foot() {
  const b = q('.sp-printer'), n = J.chosen.size, s = make('span'); if (J.bed) { b.innerHTML = PrinterPick.drawing(J.bed); s.append(make('b', '', PrinterPick.short(J.bed)), make('small', '', 'Your printer')); b.setAttribute('aria-label', `${Fit.BEDS[J.bed].name}. Change the printer`); } else { b.replaceChildren(); s.append(make('b', '', 'Choose your printer')); b.removeAttribute('aria-label'); } b.append(s);
  const g = q('.sp-go'); g.textContent = working ? 'Cancel' : n > 1 ? `Get the print file (${n} parts)` : 'Get the print file'; g.disabled = !working && !n; g.classList.toggle('primary', !working);
}
// the cabinet from the front: every drawer as high as it is, in its color, with its number
function picture(C) {
  const hex = (piece, what = 'body') => Filaments.get(Paint.filament(C.paint, piece, what, C.st.bed)).hex, P = C.R.M.Drawers.pitches(C.get, C.list), all = P.reduce((a, b) => a + b, 0), W = C.size[0] * 42 + 33, frame = button('sp-frame', undefined, () => pick(-1)), cab = make('div', 'sp-cab'), ink = h => Paint.contrast(h, '#ffffff') > Paint.contrast(h, '#16181c') ? '#fff' : '#16181c';
  cab.style.setProperty('--ratio', String(W / (all + 18))); cab.style.background = hex('cabinet_side_left'); frame.setAttribute('aria-pressed', String(J.k === -1)); frame.setAttribute('aria-label', 'The cabinet itself'); frame.style.color = ink(hex('cabinet_side_left')); cab.append(frame);
  const col = make('div', 'sp-drawers'); for (const p of C.places) if (p.k >= 0) { const d = C.list[p.k], b = button('sp-drawer', undefined, () => pick(p.k)), c = hex(Paint.front(p.k)); b.style.flexGrow = String(P[p.k]); b.style.background = c; b.style.color = ink(c); b.append(make('b', '', `${J.cab.no}-${p.no}`), make('span', '', d.text || '')); b.setAttribute('aria-pressed', String(J.k === p.k)); b.setAttribute('aria-label', `Drawer ${J.cab.no}-${p.no}${d.text ? `, ${d.text}` : ''}`); col.append(b); }
  cab.append(col); const under = button('sp-whole', 'The cabinet itself', () => pick(-1)); under.setAttribute('aria-pressed', String(J.k === -1)); q('.sp-pic').replaceChildren(cab, under);
}
function pick(k) { J.k = k; const C = J.C.get(J.cab.id + J.bed); if (!C) return; const had = document.activeElement && document.activeElement.getAttribute('aria-label'); picture(C); list(C); const b = [...q('.sp-pic').querySelectorAll('button')].find(x => x.getAttribute('aria-label') === had && had); if (b) b.focus({ preventScroll: true }); if (matchMedia('(max-width: 700px)').matches) q('.sp-right').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
function list(C) {
  const p = C.places.find(x => x.k === J.k), d = p.k >= 0 && C.list[p.k]; q('.sp-of').textContent = p.k < 0 ? J.cabs.length > 1 ? nameOf(J.cab) : 'The cabinet' : `Drawer ${J.cab.no}-${p.no}${d.text ? `: ${d.text}` : ''}`;
  q('.sp-list').replaceChildren(...p.parts.map(x => { const key = keyOf(J.cab, p.k, x), b = button('sp-part', x.words, () => { if (J.chosen.has(key)) J.chosen.delete(key); else J.chosen.set(key, { cab: J.cab, k: p.k, key, words: x.words }); b.setAttribute('aria-pressed', String(J.chosen.has(key))); say(''); foot(); }); b.setAttribute('aria-pressed', String(J.chosen.has(key))); return b; }));
}

// ---------------------------------------------------------------- the print file
const choose = then => PrinterPick.open({ title: 'Which printer do you have?', from: J.bed, done: k => { J.bed = k; show().then(() => { if (then) then(); }); } });
async function go() {
  if (working) { working = 'stop'; Engine.stop(); return; } if (!J.chosen.size) return; if (!J.bed) { choose(go); return; } const job = J, bed = J.bed; if (!await G.savable(say)) { say('This page cannot save files here.'); return; }
  working = true; foot(); say('One moment…');
  try {
    const plan = [], to = [], from = []; let paint = null;
    // (the patterns of its theme have to be here before a part is planned for the file, or it would come out plain. If they do not come there is no file, and it says why)
    for (const c of new Set([...job.chosen.values()].map(s => s.cab))) { const s = G.design.read(c.o); if (!s.paint.theme) continue; say('Waiting for the pattern …'); await G.patterns([s]); J.C.delete(c.id + J.bed); }
    for (const s of job.chosen.values()) { const C = await ready(s.cab), at = C.places.find(p => p.k === s.k).parts, x = at.find(p => keyOf(s.cab, s.k, p) === s.key) || at.find(p => p.words === s.words); if (!x) continue; plan.push(x.e); to.push([x.place]); from.push(C); paint = paint || C.paint; }
    // (cabinets in other colors: every part keeps its own, in a file of one color set each. Usually it is one cabinet)
    const groups = [...new Set(from)], files = [];
    for (const C of groups) {
      const at = plan.map((_, i) => i).filter(i => from[i] === C), mine = at.map(i => plan[i]), own = (e, part) => C.old ? Engine.partOf(C.R.files, Released.ask(C.R, C, e, part)) : Engine.part(Released.ask(C.R, C, e, part));
      const M = await G.makeParts(mine, {}, (i, e) => say(mine.length > 1 ? `Making part ${i + 1} of ${mine.length}…` : 'Making your part…'), () => working === 'stop', { ...C.st, paint: C.paint, bed }, own); if (working === 'stop') throw new Error('cancelled'); say('Writing the file…');
      const F = await G.write3mf(mine, M.meshes, bed, { paint: C.paint, ...PrintPlan.kit.groundOf('', bed), hold: C.old ? null : () => PrintPlan.kit.holdOf({ ...C.st, paint: C.paint, bed }, bed), hardware: M.hardware, to: at.map(i => to[i]), title: 'Spare part', say }), words = at.map(i => [...job.chosen.values()][i].words);
      const name = `${G.fileName(words.length > 1 ? `spare parts ${words[0]}` : words[0])}${F.ext}`; files.push({ F, name });
    }
    const R = await Host.saveAll(files.map(({ F, name }) => ({ filename: name, data: new Blob([F.bytes], { type: F.type }) }))), r = R.includes('') ? '' : R[0];
    const { F, name } = files[0], big = files.flatMap(f => f.F.L.oversize || []); window.gfdSpare = { files: files.map(f => f.name), bytes: F.bytes, plates: F.L.plates };
    say(Host.said(r, big.length ? `${big.join(', ')}: too big for this printer. The file is saved all the same.` : `Saved ${files.map(f => f.name).join(', ')}. ${Printers.get(bed) ? F.open : 'Open it in Bambu Studio and print'}.${F.L.tip ? ` ${F.L.tip}` : ''}`.replace(/\.\./g, '.')));
  } catch (e) { const stopped = e.message === 'cancelled'; if (!stopped) console.error(e); say(stopped ? working === 'stop' ? '' : 'Something else came in between. Tap once more.' : Engine.lost(e) ? 'This needs the internet. Try again when you are online.' : e.say || 'This part could not be made.'); }
  working = false; if (J === job) foot();
}
q('.sp-go').addEventListener('click', go); q('.sp-printer').addEventListener('click', () => { if (!working) choose(); }); q('#sp-close').addEventListener('click', () => box.close());
box.addEventListener('close', () => { if (working && !box.open) { working = 'stop'; Engine.stop(); } });
window.SparePart = { open(id, all = [id]) { Project.sync(); open({ cabs: cabsOf(Project.now), id: Project.now.active, want: all.includes(id) ? [id, ...all.filter(x => x !== id)] : [id, ...all] }); } };
window.Spare = { open, project, design, older, get state() { return J; }, get working() { return !!working; } };
}
