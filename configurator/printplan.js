// Print on several printers, or several cabinets: the setup in the Print tab, the parts for the planner, and one file per printer.
// The plan itself is planner.js, what one sees of it view.js. Printers and spools belong to the person, so they are kept on this
// device and are never part of a design or a link.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, STORE = 'gfd-printers-v1';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, click) => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', click); return b; };
const copy = o => JSON.parse(JSON.stringify(o)), sum = o => Object.values(o || {}).reduce((a, n) => a + n, 0), nameOf = bed => Fit.BEDS[bed].name.replace('Bambu Lab ', '');
const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, minutes = v => { const [h, m] = v.split(':'); return h * 60 + +m; };
const now = () => { const d = new Date(); return Math.ceil((d.getHours() * 60 + d.getMinutes()) / 5) * 5 % 1440; };
const placesOf = bed => PrinterFacts.PLACES[bed] || { places: 4, most: 4 };

// ---------------------------------------------------------------- what this person has
// rows: [{ id, bed, name, n: how many, places }]; spools: { code: how many }, only where it was changed; work: what was set by hand in the plan
let me = { rows: [], spools: {}, cabinets: 1, awake: null, open: false, goal: '', work: {} }, start = null;
try {
  const o = JSON.parse(localStorage.getItem(STORE) || 'null'), n = (v, lo, hi, or) => Number.isInteger(v) ? Math.min(hi, Math.max(lo, v)) : or;
  if (o && typeof o === 'object') {
    me.rows = (Array.isArray(o.rows) ? o.rows : []).filter(r => r && Fit.BEDS[r.bed]).slice(0, 20).map((r, i, a) => ({ id: Number.isInteger(r.id) && !a.slice(0, i).some(q => q.id === r.id) ? r.id : 1000 + i, bed: r.bed, name: String(r.name || nameOf(r.bed)).slice(0, 30), n: n(r.n, 1, 9, 1), places: n(r.places, 1, placesOf(r.bed).most, placesOf(r.bed).places) }));
    for (const [c, k] of Object.entries(o.spools || {})) if (Filaments.get(c)) me.spools[c] = n(k, 0, 20, 1);
    me.cabinets = n(o.cabinets, 1, 50, 1); me.open = o.open === true; me.goal = o.goal === 'plates' ? 'plates' : '';
    if (o.awake && Number.isInteger(o.awake.from) && Number.isInteger(o.awake.to)) me.awake = { from: n(o.awake.from, 0, 1439, 480), to: n(o.awake.to, 0, 1439, 1320) };
    if (o.work && typeof o.work === 'object') me.work = o.work;
  }
} catch (_) { /* a new start */ }
const kept = () => { try { return !!localStorage.getItem(STORE); } catch (_) { return false; } };
const keep = () => { G.store(STORE, JSON.stringify(me)); };

// ---------------------------------------------------------------- the parts of this design, as the planner needs them
const partId = e => e.part + (e.drawer ? '_' + e.drawer : '') + (e.piece && e.drawers && e.drawers[0] !== e.drawer ? '_' + e.piece : '');
const partsOf = over => Plater.partsPlan({ ...G.paramValues(), ...over }, { joiningKeys: G.state.join && Fit.joins(k => k in over ? over[k] : G.value(k)), paint: G.state.paint, bed: G.state.bed });
// the settings for a look from a suggestion. Names and symbols are set each by themselves, so engraving the names leaves the levers and the lock symbols as they are.
function lookSettings(l) {
  const m = G.markings(), names = l.names || m.names;
  return { assembly_marks: names !== 'none', joint_marks: names === 'color' ? 'color' : 'engraved', lever_marks: m.lever && !l.symbols ? 'color' : 'none', ...(l.symbols && m.lock ? { lock_marks: l.symbols } : {}) };
}
// what the shape of the parts depends on: every setting but those of the picture, and which parts there are
const shape = plan => JSON.stringify([G.params.filter(p => Labels.of(p).group !== 'view').map(p => G.value(p.name)), plan.map(e => [partId(e), (e.subs || []).map(s => s.part)])]);
let made = { key: null, meshes: null, feats: null, hardware: [] }, cut = { key: null }, making = null;      // the last design, and the same in the look of a suggestion
const markOf = s => /_(jmarks|names)$/.test(s.part) ? { words: true } : /_lever$/.test(s.part) ? { words: false, use: 'lever' } : /^lock_(top|bar)_marks$/.test(s.part) ? { words: false, use: 'lock' } : { words: false };
function planParts(plan) {
  const { paint, bed } = G.state, fil = (part, piece) => { const o = Paint.ofPart(part, piece); return Paint.filament(paint, o.k, o.what, bed); };
  return plan.map((e, i) => ({ id: partId(e), name: e.name, qty: e.qty, w: made.meshes[i].size[0], d: made.meshes[i].size[1], body: fil(e.part, e.piece),
    subs: (e.subs || []).map(s => ({ fil: fil(s.part, e.piece), part: s.part, ...markOf(s) })), feetIn: (e.subs || []).some(s => s.part === 'cabinet_bottom_feet'), feat: made.feats[i] }));
}

// ---------------------------------------------------------------- the plan
let view = null, input = null, on = false;
const printers = () => me.rows.flatMap(r => Array.from({ length: r.n }, (_, k) => { const id = `p${r.id}-${k + 1}`; return { id, name: r.n > 1 ? `${r.name} ${k + 1}` : r.name, bed: r.bed, places: r.places, off: !!(me.work.off || []).includes(id) }; }));
// everything the planner gets. setup: what belongs to this page only; it travels along so that Undo in the plan can bring it back
function compose(parts) {
  const P = printers(), codes = new Set(parts.flatMap(p => [p.body, ...p.subs.map(s => s.fil)])), w = me.work, has = f => P.some(p => p.id === f.printer) && (codes.has(f.code) || (w.added || {})[f.code]);
  if (P.every(p => p.off)) P.forEach(p => { p.off = false; });
  return { parts, cabinets: me.cabinets, printers: P, spools: { ...me.spools }, added: Object.fromEntries(Object.entries(w.added || {}).filter(([c]) => codes.has(c))), fixed: (w.fixed || []).filter(has), without: (w.without || []).filter(has),
    awake: me.awake, start, ...(me.goal === 'plates' ? { goal: 'plates' } : {}), look: looks(w.look || {}, parts, codes, P),
    setup: { rows: copy(me.rows) } };
}
// what a suggestion changed in the look, as far as it still applies to this design
function looks(l, parts, codes, P) {
  const o = {}, some = (t, ok) => { const e = Object.entries(t || {}).filter(([k]) => ok(k)); return e.length ? Object.fromEntries(e) : null; };
  const has = f => parts.some(p => p.subs.some(f));
  if (['engraved', 'none'].includes(l.names) && has(s => s.words)) o.names = l.names; if (['engraved', 'none'].includes(l.symbols) && has(s => s.use)) o.symbols = l.symbols;
  const t = some(l.textAs, p => P.some(q => q.id === p)), m = some(l.same, c => codes.has(c)); if (t) o.textAs = t; if (m) o.same = m;
  return o;
}
// a change made in the plan, or taken back there: the setup follows
function heard(next) {
  input = next;
  Object.assign(me, { cabinets: next.cabinets, awake: next.awake, goal: next.goal === 'plates' ? 'plates' : '', spools: { ...next.spools } }, next.setup ? copy(next.setup) : {}); start = next.start;
  me.work = { added: next.added, fixed: next.fixed, without: next.without, look: next.look, off: next.printers.filter(p => p.off).map(p => p.id) };
  keep(); side();
}
// a change made in the setup
function send() {
  keep(); layout(); side();
  if (!view) { work(); return; }
  input = compose(input.parts); view.set(input);
}
const wait = (text, part) => { const w = $('planwait'); w.hidden = !text; if (text) { w.querySelector('p').textContent = text; const b = w.querySelector('progress'); b.hidden = part === undefined; if (part !== undefined) b.value = part; } $('plan').hidden = !!text; };
function closePlan() { if (view) { view.destroy(); view = null; } }
// brings what is on the screen up to date with the design. The parts are only made when their shape changed.
async function work() {
  if (!on || !shown()) return;
  lead();
  if (!me.rows.length) { closePlan(); return; }
  const plan = partsOf(), key = shape(plan);
  if (made.key !== key) {
    if (making) { if (making.key !== key) { making.stop = true; Engine.stop(); } return; }
    closePlan(); const mine = making = { key, stop: false }; wait('Getting ready…');
    try {
      const m = await G.makeParts(plan, {}, (i, e) => wait(`Making the parts to see how long they take: ${i + 1} of ${plan.length}, ${e.name}`, i / plan.length), () => mine.stop);
      const feats = [];
      for (let i = 0; i < plan.length; i++) { wait('Working out the print times…', 1); feats.push(TimeModel.features(m.meshes[i], { settings: plan[i].settings, subs: m.meshes[i].subs, lanes: plan[i].lanes })); await new Promise(r => setTimeout(r, 0)); }
      if (!mine.stop) made = { key, ...m, feats };
    } catch (e) {
      if (e.message !== 'cancelled') { console.error(e); making = null; if (shape(partsOf()) === key) { wait('These parts cannot be made here with these settings.'); return; } }
    }
    making = null; work(); return;
  }
  const parts = planParts(plan);
  if (view && JSON.stringify(parts) === JSON.stringify(input.parts)) return;
  input = compose(parts); wait('');
  if (view) view.set(input);
  else view = PlanView.mount($('plan'), { input, look: {}, get title() { return G.state.name || 'Print plan'; }, onInput: heard, onFile: file, noFiles: () => Host.files === null });
  side();
}

// ---------------------------------------------------------------- the file for one printer
let writing = false;
async function file(id, res, from, say) {
  if (writing) { say('One file at a time. Try again in a moment.'); return; }
  writing = true;
  try {
    if (!await G.savable(say)) { say('This device cannot save files.'); return; }
    const p = from.printers.find(q => q.id === id), job = Planner.file(from, res, id), all = partsOf(), ids = all.map(partId); let plan = all, M = made;
    if (from.look.names || from.look.symbols) {                   // other parts than the ones the plan was made with
      const over = lookSettings(from.look), key = made.key + JSON.stringify(over); plan = partsOf(over);
      if (cut.key !== key) cut = { key, ...await G.makeParts(plan, over, (i, e) => say(`Making the parts in the new look: ${i + 1} of ${plan.length}`), () => false) };
      M = cut; job.parts = job.parts.map(x => ({ ...x, subs: x.subs.filter(Boolean) }));
    }
    say('Making the file…');
    const at = job.use.map(i => plan.findIndex(e => partId(e) === from.parts[i].id));
    const left = i => from.parts[i].subs.filter(s => !(s.words && from.look.names) && !(s.use && from.look.symbols)).map(s => s.part).join();
    if (at.includes(-1) || from.parts.some((x, i) => x.id !== ids[i]) || job.use.some((i, k) => (plan[at[k]].subs || []).map(s => s.part).join() !== left(i))) throw new Error('the parts of the plan and of the design differ');
    const { L, bytes } = await G.write3mf(at.map((i, k) => ({ ...plan[i], qty: job.qty[k] })), at.map(i => M.meshes[i]), p.bed, { hardware: M.hardware, job });
    const name = `${G.designName()}_${G.fileName(p.name) || 'printer'}.3mf`;
    await Host.files.save({ filename: name, data: new Blob([bytes], { type: 'model/3mf' }) });
    say(`Saved ${name} with ${L.plates.length} plate${L.plates.length > 1 ? 's' : ''}. Open it in Bambu Studio.${L.tip ? ' ' + L.tip : ''}`);
  } catch (e) { console.error(e); say('The file could not be saved. Try again.'); }
  finally { writing = false; }
}

// ---------------------------------------------------------------- the setup in the Print tab
// The automatic settings of a design follow one printer. That is the H3C when there is one: it can print the feet into the bottom panel.
function lead() {
  const beds = me.rows.map(r => r.bed), to = beds.includes('h3c') ? 'h3c' : beds.includes(G.state.bed) && G.state.chosen ? G.state.bed : beds[0];
  if (to && (to !== G.state.bed || !G.state.chosen)) { $('xbed').value = to; $('xbed').dispatchEvent(new Event('change')); }
}
function leadNote() {
  const bed = G.state.bed, others = [...new Set(me.rows.map(r => r.bed))].filter(b => b !== bed); if (!others.length) return '';
  const differs = n => others.some(b => G.look({ ...G.state, bed: b })(n) !== G.value(n)), t = [];
  if (G.value('feet') && differs('feet_style')) t.push({ printed: 'its rubber feet are printed into the bottom panel', push_in: 'its rubber feet are printed separately', solid: 'its feet are part of the bottom panel, without rubber' }[G.value('feet_style')]);
  if (differs('joint_marks')) t.push(G.value('joint_marks') === 'color' ? 'the names on the parts are in a second color' : 'the names on the parts are engraved');
  return t.length ? `The cabinet is set up for the ${nameOf(bed)}: ${t.join(' and ')}.` : '';
}
const set = make('details'), rooms = make('div'), narrow = matchMedia('(max-width:860px)');
set.open = !narrow.matches; narrow.addEventListener('change', () => { set.open = !narrow.matches; });
function stepper(name, v, lo, hi, change, small = '') { const s = make('div', 'stepper'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', name); UI.stepper(s, name, d => change(v + d))(String(v), small, v <= lo ? 'This is the least' : '', v >= hi ? 'This is the most' : ''); return s; }
const field = (text, el) => { const l = make('label', 'lb', text); l.append(el); return l; };
const timeBox = (v, change) => { const i = make('input'); i.type = 'time'; i.value = clock(v); i.addEventListener('change', () => { if (i.value) change(minutes(i.value)); }); return i; };
function side() {
  if (!on) return;
  // the control that was in use stays in use: it is drawn again at the same spot
  const all = () => [...rooms.querySelectorAll('button,input,select')], had = all().indexOf(document.activeElement), kids = [];
  const rowsChanged = () => { lead(); send(); }, none = !me.rows.length;
  if (none) kids.push(make('h3', '', 'Which printers do you have?'), make('p', 'note', 'Start with one. You can add the others then, and you see what prints where and when it is done.')); else kids.push(make('h3', '', 'My printers'));
  for (const r of me.rows) {
    const d = make('div', 'pr'), top = make('div', 'row'), s = make('select'), three = make('div', 'three'), P = placesOf(r.bed);
    s.setAttribute('aria-label', 'Printer model'); s.append(...Object.entries(Fit.BEDS).map(([k, b]) => new Option(b.name, k))); s.value = r.bed;
    s.addEventListener('change', () => { if (r.name === nameOf(r.bed)) r.name = nameOf(s.value); r.bed = s.value; r.places = placesOf(r.bed).places; rowsChanged(); });
    top.append(s);
    if (me.rows.length > 1) { const x = button('', 'Remove', () => { me.rows = me.rows.filter(q => q !== r); rowsChanged(); }); x.setAttribute('aria-label', `Remove ${r.name}`); top.append(x); }
    const n = make('input'); n.type = 'text'; n.maxLength = 30; n.value = r.name; n.addEventListener('change', () => { r.name = G.plainText(n.value) || nameOf(r.bed); send(); });
    const c = make('div'), q = make('div');
    c.append(make('span', 'lb', 'How many'), stepper(`How many ${r.name}`, r.n, 1, 9, v => { r.n = v; send(); }));
    q.append(make('span', 'lb', 'Spool places'), stepper(`Spool places of ${r.name}`, r.places, 1, P.most, v => { r.places = v; send(); }, r.places === 1 ? 'no AMS' : ''));
    three.append(field('Your name for it', n), c, q); d.append(top, three); kids.push(d);
  }
  const add = make('select'); add.id = 'addprinter'; add.setAttribute('aria-label', 'Add a printer');
  add.append(new Option(none ? 'Choose a printer' : '+ Add a printer', ''), ...Object.entries(Fit.BEDS).map(([k, b]) => new Option(b.name, k)));
  add.addEventListener('change', () => { addRow(add.value); rowsChanged(); }); kids.push(add);
  if (none) { set.open = true; $('plansum').textContent = 'No printer yet'; rooms.replaceChildren(...kids); return; }        // (the rest has nothing to work with yet)
  const note = leadNote(); if (note) kids.push(make('p', 'note', note));
  const cabs = make('div', 'cabs'); cabs.append(make('h3', '', 'How many cabinets?'), stepper('How many cabinets', me.cabinets, 1, 50, v => { me.cabinets = v; send(); })); kids.push(cabs);
  const codes = input ? [...new Set(input.parts.flatMap(p => [p.body, ...p.subs.map(s => s.fil)]))] : [];
  if (codes.length) {
    kids.push(make('h3', '', 'My spools'), make('p', 'note', 'How many you have of the filaments in this cabinet.'));
    for (const c of codes) { const f = Filaments.get(c), d = make('div', 'sp'), o = make('i', 'dot'); o.style.setProperty('--c', f.hex); d.append(o, make('span', '', f.label), stepper(`Spools of ${f.label}`, Planner.owned(me, c), 0, 20, v => { me.spools[c] = v; send(); })); kids.push(d); }
  }
  kids.push(make('h3', '', 'When can you change plates?'));
  const seg = make('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'When can you change plates?');
  for (const [v, t] of [[null, 'Any time'], [{ from: 480, to: 1320 }, 'Only some hours']]) { const b = button('', t, () => { if (!!me.awake !== !!v) { me.awake = v; send(); } }); b.setAttribute('aria-pressed', String(!!v === !!me.awake)); seg.append(b); }
  kids.push(seg);
  if (me.awake) { const d = make('div', 'pair'); d.append(field('From', timeBox(me.awake.from, v => { me.awake = { ...me.awake, from: v }; send(); })), field('To', timeBox(me.awake.to, v => { me.awake = { ...me.awake, to: v }; send(); }))); kids.push(d); }
  const st = make('div', 'pair'); st.append(field('First plate starts at', timeBox(start, v => { start = v; send(); }))); kids.push(st);
  rooms.replaceChildren(...kids);
  const a = all()[had]; if (had >= 0 && a) a.focus({ preventScroll: true });
  $('plansum').textContent = `${printers().map(p => p.name).join(', ')}. ${me.cabinets} cabinet${me.cabinets > 1 ? 's' : ''}. ${me.awake ? 'Plates changed only some hours.' : 'Plates changed at any time.'}`;
}
// one more of a model that is there already only counts
function addRow(bed) {
  const r = me.rows.find(r => r.bed === bed);
  if (r) r.n = Math.min(9, r.n + 1); else me.rows.push({ id: Math.max(0, ...me.rows.map(r => r.id)) + 1, bed, name: nameOf(bed), n: 1, places: placesOf(bed).places });
}

const shown = () => UI.tab === 'Print';
function layout() {
  const now = on && shown() && me.rows.length > 0;             // (before there is a printer the picture stays, and the Print tab asks for one)
  document.body.classList.toggle('several', on); set.classList.toggle('first', !me.rows.length); document.body.classList.toggle('planning', now); $('planroom').hidden = !now; $('planset').hidden = !on;
  $('oneprinter').setAttribute('aria-pressed', String(!on)); $('several').setAttribute('aria-pressed', String(on));
  $('h-file').textContent = on ? 'Your print files' : 'Your print file';
}
function turn(to) {
  on = me.open = to;
  if (to) {
    if (start === null) start = now();
    if (!me.rows.length && G.state.chosen) addRow(G.state.bed);
    side();
  } else closePlan();
  keep(); layout(); if (to) work();
}
{
  const s = make('summary'), t = make('span', '', 'Printers and spools'), m = make('span'); m.id = 'plansum'; t.append(m); s.append(t); set.append(s, rooms);
  $('planset').append(set);
  const w = make('div'), b = make('progress'), p = make('div'); w.id = 'planwait'; w.setAttribute('role', 'status'); w.append(make('p'), b); w.hidden = true; b.max = 1; p.id = 'plan'; $('planroom').append(w, p);
}
const several = () => { if (on) return; const first = !kept(); turn(true); if (first) set.open = true; };
$('several').addEventListener('click', several);
$('oneprinter').addEventListener('click', () => { if (on) turn(false); });
$('moreprinters').addEventListener('click', () => { UI.show('Print'); several(); $('several').focus(); });
// the plan has an Undo of its own; the keys mean that one while the plan is on the screen
addEventListener('keydown', e => {
  if (!document.body.classList.contains('planning') || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'z' || /^(text|search|number)$/.test(e.target.type || '') || document.querySelector('dialog[open]')) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (view) view.undo();
}, true);
G.on.tab = () => {
  if (making && !shown()) { making.stop = true; Engine.stop(); }          // the picture needs the engine now
  layout(); if (on) { side(); work(); }
};
const changed = G.on.changed; let soon = 0;
G.on.changed = () => { changed(); if (on) { clearTimeout(soon); soon = setTimeout(() => { side(); work(); }, 300); } };
const ready = G.on.ready; G.on.ready = () => { ready(); if (me.open) turn(true); };
Host.filesKnown.then(() => { if (view) view.redraw(); });
window.PrintPlan = { turn, get view() { return view; }, get input() { return input; }, get parts() { return made; }, get cut() { return cut; }, get busy() { return !!making || writing || !!(view && view.busy); } };
}
