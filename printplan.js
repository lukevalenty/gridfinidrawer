// Print on several printers, or several cabinets: the setup in the Print tab, the parts for the planner, and one file per printer.
// The plan itself is planner.js, what one sees of it view.js. Printers and spools belong to the person, so they are kept on this
// device and are never part of a design or a link.
// With the goal 'steps' the plan is stepplan.js: one drawer at a time. PrintPlan.kit is what that file uses from here.
// PrintPlan.set(job) plans an arrangement of different cabinets instead of the design on the screen: see the part about it below.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, STORE = 'gfd-printers-v1';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, click) => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', click); return b; };
const copy = o => JSON.parse(JSON.stringify(o)), sum = o => Object.values(o || {}).reduce((a, n) => a + n, 0), nameOf = bed => Fit.BEDS[bed].name.replace('Bambu Lab ', '');
const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, minutes = v => { const [h, m] = v.split(':'); return h * 60 + +m; };
const now = () => { const d = new Date(); return Math.ceil((d.getHours() * 60 + d.getMinutes()) / 5) * 5 % 1440; };
const placesOf = bed => { const p = PrinterFacts.placesFor(bed), q = Printers.get(bed); return q && q.way === 'changer' ? { ...p, places: MyPrinters.unit(bed) ? q.places : 1 } : p; };

// ---------------------------------------------------------------- what this person has
// hold: 'easy' or 'snug' if the cabinet's panels are always to sit that way, '' (usual): by the printers' numbers
// rows: [{ id, bed, name, n: how many, places }]; spools: { code: how many }, only where it was changed; work: what was set by hand in the plan
let me = { rows: [], spools: {}, cabinets: 1, awake: null, open: false, goal: '', work: {}, hold: '' }, start = null;
// how many filaments the printers here take at once (several: a part with more colors goes to the one with more places); for a printer that is not among them, what it usually holds
Fit.holds = bed => me.rows.some(r => r.bed === bed) ? Math.max(...me.rows.map(r => r.places)) : placesOf(bed).places;
try {
  const o = JSON.parse(localStorage.getItem(STORE) || 'null'), n = (v, lo, hi, or) => Number.isInteger(v) ? Math.min(hi, Math.max(lo, v)) : or;
  if (o && typeof o === 'object') {
    me.rows = (Array.isArray(o.rows) ? o.rows : []).filter(r => r && typeof r.bed === 'string' && Fit.know(r.bed)).slice(0, 20).map((r, i, a) => ({ id: Number.isInteger(r.id) && !a.slice(0, i).some(q => q.id === r.id) ? r.id : 1000 + i, bed: r.bed, name: String(r.name || nameOf(r.bed)).slice(0, 30), n: n(r.n, 1, 9, 1), places: n(r.places, 1, placesOf(r.bed).most, placesOf(r.bed).places), units: units(r.units) }));
    for (const [c, k] of Object.entries(o.spools || {})) if (Filaments.get(c)) me.spools[c] = n(k, 0, 99, 1);
    me.hold = ['easy', 'snug'].includes(o.hold) ? o.hold : ''; me.cabinets = n(o.cabinets, 1, 50, 1); me.open = o.open === true; me.goal = ['plates', 'steps'].includes(o.goal) ? o.goal : '';
    if (o.awake && Number.isInteger(o.awake.from) && Number.isInteger(o.awake.to)) me.awake = { from: n(o.awake.from, 0, 1439, 480), to: n(o.awake.to, 0, 1439, 1320) };
    if (o.work && typeof o.work === 'object') me.work = o.work;
  }
} catch (_) { /* a new start */ }
// each printer: [{ name: its own name, nozzle: 0.4, plate: what lies on it (PLATES), loaded: [the spool in each place, or null], never: [codes that are not to go in] }], for all projects
// Types that do not stick to a plate or stick too well: the bed temperature of that plate is 0 in Bambu Lab's own profiles of these filaments (profiles/*.json)
const PLATES = { 'Textured PEI': { file: 'Textured PEI Plate' }, 'Smooth PEI': { file: 'High Temp Plate' }, Engineering: { file: 'Engineering Plate' }, Cool: { file: 'Cool Plate', not: /^(PETG|ABS|ASA|PC|PCTG)/ }, SuperTack: { file: 'Supertack Plate', not: /^(ABS|ASA|PC|TPU)|Silk/ } }, NOZZLE = 0.4;
// what a file needs to know about the build plate: that of this printer; or, for a kind of printer (bed), the one that lies in all of them. {}: the usual one
const groundOf = (id, bed) => { const ids = id ? [id] : printers().filter(p => p.bed === bed).map(p => p.id), l = ids.map(x => (unitOf(x) || {}).plate || ''), g = l.length && l.every(x => x === l[0]) && PLATES[l[0]]; return { ...(g ? { ground: g.file } : {}), ...(ids.some(x => (unitOf(x) || {}).fit3) ? { fit: fitOf(ids) } : {}), hold: d => holdOf(d, id ? '' : bed) }; };
// the numbers of the fit board (fitboard.js) for a filament: those of this printer; for a kind of printer only if all of them have the same
// how firmly the panels of this cabinet may sit (fitboard.js: hold). One answer for the whole project, whoever prints which panel: it counts every printer that is in use for it and can print them.
// d: a design ({ paint, bed, params }); bed: only printers of this kind (one file, and no plan). { hold, fit, stop: [{ id, name, code, why }], by: [names] }. What the person chose by hand goes first
function holdOf(d, bed) {
  const all = printers().filter(p => (bed ? p.bed === bed : !p.off) && ((unitOf(p.id) || {}).nozzle || NOZZLE) === NOZZLE), codes = [...new Set(FitBoard.PANELS.map(k => { const o = Paint.ofPart(k); return Paint.filament(d.paint || {}, o.k, o.what, d.bed); }))];
  let size = 1; const sizes = (() => { try { const get = G.valueOf(d), s = Fit.sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units')); size = Math.max(get('grid_width'), get('grid_depth')); return [s.panel, s.back, s.side]; } catch (_) { return null; } })(), can = sizes ? all.filter(p => sizes.some(s => Fit.fits(Fit.BEDS[p.bed], s))) : all;
  const list = can.flatMap(p => { const no = barred(p.id, codes), fits = (unitOf(p.id) || {}).fit3; return codes.filter(c => !no.includes(c)).map(code => ({ id: p.id, name: p.name, code, size, n: (FitBoard.find(fits, code) || {}).n, set: corrects(p.bed) && (!bed || !!fitOf(all.map(q => q.id))(code)) })); });
  const r = { ...FitBoard.hold(list), by: [...new Set(list.map(x => x.name))], own: me.hold };
  return !me.hold || me.hold === r.hold ? r : me.hold === 'easy' ? { ...r, hold: 'easy', fit: 0 } : { ...r, hold: 'snug', fit: Math.min(0, ...list.map(x => FitBoard.snug(x.n, x.set).fit).filter(Number.isFinite)) };
}
// does the program for this printer take the outline correction from the file? (Those nobody has tried it with count as no)
const corrects = bed => !Printers.get(bed) || ['project', 'prusa'].includes(Slicers.kind(MyPrinters.slicer(bed)));
const fitOf = ids => code => { const l = ids.map(x => FitBoard.find((unitOf(x) || {}).fit3, code)); return l.length && l.every(x => x && String(x.n) === String(l[0].n)) ? l[0].n : null; };
const lies = (code, plate) => { const p = PLATES[plate], f = Filaments.get(code); return !p || !p.not || !p.not.test(f.typeName || '') && !p.not.test(f.type && (Filaments.type(f.type) || {}).name || '') && !/Silk/.test(plate === 'SuperTack' ? f.label : ''); };
// what of these filaments cannot go into this printer: because of its plate, or because the person said so
const barred = (id, codes) => { const u = unitOf(id); return u ? codes.filter(c => (u.never || []).includes(c) || !lies(c, u.plate)) : []; };
function units(l) { const plain = t => G.plainText(t.replace(/[<>]/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 30); return (Array.isArray(l) ? l : []).slice(0, 9).map(u => { u = u && typeof u === 'object' ? u : {}; return { ...(typeof u.name === 'string' && plain(u.name) ? { name: plain(u.name) } : {}), ...([0.2, 0.4, 0.6, 0.8].includes(u.nozzle) ? { nozzle: u.nozzle } : {}), ...(typeof u.plate === 'string' && u.plate ? { plate: plain(u.plate) } : {}), ...(Array.isArray(u.loaded) ? { loaded: u.loaded.slice(0, 24).map(c => typeof c === 'string' && Filaments.known(c) ? c : null) } : {}), ...(Object.keys(FitBoard.tidy(u.fit3)).length ? { fit3: FitBoard.tidy(u.fit3) } : {}), ...((u.fits || u.fit2 || u.fitOld) && u.fitOld !== false ? { fitOld: true } : {}), ...(Array.isArray(u.never) && u.never.length ? { never: u.never.filter(c => typeof c === 'string' && Filaments.known(c)).slice(0, 24) } : {}) }; }); }
const unitName = (r, k) => { const u = (r.units || [])[k]; return u && u.name || (r.n > 1 ? `${r.name} ${k + 1}` : r.name); };
const unitOf = id => { const m = /^p(\d+)-(\d+)$/.exec(id), r = m && me.rows.find(r => r.id === +m[1]); return r && +m[2] <= r.n ? { r, k: +m[2] - 1, model: nameOf(r.bed), ...((r.units || [])[+m[2] - 1] || {}) } : null; };
function setUnit(id, o) { const x = unitOf(id); if (!x) return; const l = x.r.units || (x.r.units = []); while (l.length <= x.k) l.push({}); Object.assign(l[x.k], o); x.r.units = units(l); keep(); if (on || J) side(); }
const setOff = (id, v) => { const w = mine().work, l = new Set(w.off || []); if (v) l.add(id); else l.delete(id); w.off = [...l]; keep(); if (J) saveJob(); };
const kept = () => { try { return !!localStorage.getItem(STORE); } catch (_) { return false; } };
const keep = () => { G.store(STORE, JSON.stringify(me)); if (Spools.now.list.some(s => s.p) && Spools.only(JSON.parse(JSON.stringify(Spools.now)), printers())) Spools.change(S => Spools.only(S, printers())); };      // (a printer that is gone: its spools lie on the shelf)
// the spools there are (spools.js). owned: how many, used up ones not counted; short: how many these grams take, and how many of them (more) are to be bought
const reel = { cap: c => Planner.full(c), owned: c => Planner.owned(me, c) }, owned = c => Spools.have(Spools.now, c, reel);
function setSpools(c, n) { me.spools[c] = Math.max(0, Math.min(99, n)); Spools.change(S => Spools.count(S, c, me.spools[c])); keep(); }
function short(c, grams) { const l = Spools.now.list.filter(s => s.c === c).map(s => Math.max(0, reel.cap(c) - s.g)); return Planner.spoolsFor(grams, [...l, ...Array(Math.max(0, owned(c) - l.length)).fill(reel.cap(c))], reel.cap(c)); }

// ---------------------------------------------------------------- the parts of this design, as the planner needs them
let J = null;                          // the arrangement that is planned, or null: the design on the screen
const partId = e => e.part + (e.drawer ? '_' + e.drawer : '') + (e.piece && e.drawers && e.drawers[0] !== e.drawer ? '_' + e.piece : '');
const partsOf = over => Plater.partsPlan({ ...G.paramValues(), ...over }, { joiningKeys: G.state.join && Fit.joins(k => k in over ? over[k] : G.value(k)), paint: G.state.paint, bed: G.state.bed });
// the settings for a look from a suggestion. Names and symbols are set each by themselves, so engraving the names leaves the levers and the lock symbols as they are.
function lookSettings(l, get) {
  const m = get ? { names: get('assembly_marks') ? get('joint_marks') : 'none', lever: Paint.leverInk(get), lock: get('lock_marks') } : G.markings(), names = l.names || m.names;
  return { assembly_marks: names !== 'none', joint_marks: names === 'color' ? 'color' : 'engraved', lever_marks: m.lever && !l.symbols ? 'color' : 'none', ...(l.symbols && m.lock ? { lock_marks: l.symbols } : {}) };
}
// what the shape of the parts depends on: every setting but those of the picture, and which parts there are
const shape = plan => JSON.stringify([G.params.filter(p => Labels.of(p).group !== 'view').map(p => G.value(p.name)), plan.map(e => [partId(e), (e.subs || []).map(s => s.part)]), G.onBack()]);
let made = { key: null, meshes: null, feats: null, hardware: [] }, cut = { key: null }, making = null;      // the last design, and the same in the look of a suggestion
const markOf = s => /_(jmarks|names)$/.test(s.part) ? { words: true } : /_lever$/.test(s.part) ? { words: false, use: 'lever' } : /^lock_(top|bar)_marks$/.test(s.part) ? { words: false, use: 'lock' } : { words: false };
function planParts(plan) {
  const { paint, bed } = G.state, fil = (part, piece) => { const o = Paint.ofPart(part, piece); return Paint.filament(paint, o.k, o.what, bed); };
  return plan.map((e, i) => ({ id: partId(e), name: e.name, qty: e.qty, w: made.meshes[i].size[0], d: made.meshes[i].size[1], solid: Plater.solidOf(made.meshes[i]), body: fil(e.part, e.piece),
    subs: (e.subs || []).map(s => ({ fil: fil(s.part, e.piece), part: s.part, ...markOf(s) })), feetIn: (e.subs || []).some(s => /^(cabinet_bottom_feet|cover_band)$/.test(s.part)), feat: made.feats[i] }));
}

// ---------------------------------------------------------------- the plan
let view = null, input = null, on = false;
// the shape of every part that was made, by its id (kit.form), and the drawers a print of labels or handles is for: [[drawer, what is on it]]
const forms = new Map(), know = (id, f) => { if (!forms.has(id)) forms.set(id, f.map(v => +v.toPrecision(7))); if (forms.size > 3000) forms.delete(forms.keys().next().value); };
const covers = (part, v, ks) => { if (!/^(labels|handles)/.test(part)) return undefined; const L = Drawers.list(v), all = ks || L.map((_, k) => k); return /^labels/.test(part) ? all.map(k => [k, JSON.stringify([L[k].text, v.label_style, v.grid_width])]) : all.filter(k => Drawers.grip(L[k]) === 'apart').map(k => [k, `fold-out ${v.grid_width}${L[k].deep ? ' low' : ''}`]); };
let room = false;                      // the print view (printroom.js) is on: it plans from the steps, whatever the list below it was set to
const bySteps = () => room || mine().goal === 'steps' && !!(J || !G.value('only_bins'));      // one drawer at a time (stepplan.js)
const mine = () => J ? J.mem : me;      // goal and what was set by hand: of the arrangement, or of the single plan
// (changed by hand: as many as the part with the most of them needs. hands: compose)
let hands = 4;
const printers = () => me.rows.flatMap(r => Array.from({ length: r.n }, (_, k) => { const id = `p${r.id}-${k + 1}`; return { id, name: unitName(r, k), bed: r.bed, ...(r.places < 2 && Printers.get(r.bed) ? { places: hands, hand: true } : { places: r.places }), off: !!(mine().work.off || []).includes(id) }; }));
// The ways out where a part takes more filaments at once than a printer holds (planner.js, WAYS): a look that needs fewer, in all cabinets, as one step of Undo. -> [what the button says, what it does] or null
const LOOKS = { label: ['Engrave the words on the labels', { label_style: 'engraved' }, 'The words on the labels are engraved now.'], bins: ['Engrave the words on the bins', { bin_label_style: 'engraved' }, 'The words on the bins are engraved now.'], names: ['Engrave the part names', { joint_marks: 'engraved' }, 'The part names are engraved now.'], lever: ['Levers in one color', { lever_marks: 'none' }, 'The levers are one color now.'], lock: ['Engrave the lock symbols', { lock_marks: 'engraved' }, 'The lock symbols are engraved now.'] };
function wayOut(k) {
  if (k === 'theme') { const l = Project.cabs(); if (!window.ThemesUI || !Theming.lib || !Project.now.items.some(i => (((i.id === Project.now.active ? G.state : i.state) || {}).paint || {}).theme)) return null; return ThemesUI.single(l, true) ? [`Theme: ${ThemesUI.singleWord(l).toLowerCase()}`, () => ThemesUI.single(l)] : ['Choose another theme', () => { UI.show('Item'); ThemesUI.open(); }]; }
  const w = LOOKS[k]; return w ? [w[0], () => Project.change(q => { for (const i of q.items) i.state = { ...i.state, params: { ...i.state.params, ...w[1] } }; }, w[2])] : null;
}
// everything the planner gets. setup: what belongs to this page only; it travels along so that Undo in the plan can bring it back
function compose(parts, plain) {
  hands = Math.max(4, ...parts.map(p => new Set([p.body, ...p.subs.map(s => s.fil)]).size)); const P = printers(), codes = new Set(parts.flatMap(p => [p.body, ...p.subs.map(s => s.fil)])), w = mine().work, has = f => P.some(p => p.id === f.printer) && (codes.has(f.code) || (w.added || {})[f.code]);
  if (P.every(p => p.off)) P.forEach(p => { p.off = false; });
  return { parts, cabinets: me.cabinets, printers: P, spools: { ...me.spools }, added: Object.fromEntries(Object.entries(w.added || {}).filter(([c]) => codes.has(c))), fixed: (w.fixed || []).filter(has), without: (w.without || []).filter(has),
    awake: me.awake, start, ...(mine().goal ? { goal: mine().goal } : {}), look: looks(w.look || {}, parts, codes, P),
    setup: { rows: copy(me.rows), ...(J ? { made: madeNow() } : {}) }, ...(J && !plain ? restOf(parts) : {}) };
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
  if (J) {
    Object.assign(me, { awake: next.awake, spools: { ...me.spools, ...next.spools } }, next.setup && next.setup.rows ? { rows: copy(next.setup.rows) } : {}); start = next.start;
    Object.assign(J.mem, { goal: next.goal || '', work: { added: next.added, fixed: next.fixed, without: next.without, look: next.look, off: next.printers.filter(p => p.off).map(p => p.id) } });
    keep(); saveJob(); side(); return;
  }
  Object.assign(me, { cabinets: next.cabinets, awake: next.awake, goal: next.goal === 'plates' ? 'plates' : '', spools: { ...next.spools } }, next.setup ? copy(next.setup) : {}); start = next.start;
  me.work = { added: next.added, fixed: next.fixed, without: next.without, look: next.look, off: next.printers.filter(p => p.off).map(p => p.id) };
  keep(); side();
}
// a change made in the setup
function send() {
  if (J) { keep(); side(); planJob(); return; }
  if (G.hooks.spools) G.hooks.spools();      // (a theme has as many colors as the printer holds: themes_ui.js)
  keep(); layout(); side();
  if (!view || bySteps()) { work(); return; }
  input = compose(input.parts); view.set(input);
}
const wait = (text, part, stop) => { const w = $('planwait'); w.hidden = !text; if (text) { w.querySelector('p').textContent = text; const b = w.querySelector('progress'); b.hidden = part === undefined; if (part !== undefined) b.value = part; const x = w.querySelector('button'); x.hidden = !stop; x.textContent = typeof stop === 'string' ? stop : 'Stop'; } $('plan').hidden = !!text; };
function closePlan() { if (view) { view.destroy(); view = null; } if (window.StepPlan) StepPlan.close(); }
// to another way of printing: '' (done soonest), 'plates', 'whole', or 'steps'
function aim(goal) { if (J && view && input && input.sets && Object.keys(J.mem.done).length) fold(); mine().goal = goal; keep(); if (J) saveJob(); closePlan(); input = null; layout(); side(); work(); }
// brings what is on the screen up to date with the design. The parts are only made when their shape changed.
async function work() {
  if (J) { planJob(); return; }
  if (!on || !shown()) return;
  lead();
  if (!me.rows.length) { closePlan(); return; }
  if (bySteps()) { if (making) { making.stop = true; Engine.stop(); } if (view) closePlan(); wait(''); $('plan').hidden = false; input = null; StepPlan.show(); return; }
  if (window.StepPlan) StepPlan.close();
  if (G.state.paint && G.state.paint.theme && partsOf().some(e => e.late)) { wait('Waiting for the pattern …'); try { await G.patterns(); } catch (e) { wait(e.say || 'This needs the internet.'); return; } }
  const plan = partsOf(), key = shape(plan);
  if (made.key !== key) {
    if (making) { if (making.key !== key) { making.stop = true; Engine.stop(); } return; }
    closePlan(); const mine = making = { key, stop: false }; wait('Getting ready…');
    try {
      const m = await G.makeParts(plan, {}, (i, e) => wait(`Making the parts to see how long they take: ${i + 1} of ${plan.length}, ${e.name}`, i / plan.length), () => mine.stop);
      const feats = [];
      for (let i = 0; i < plan.length; i++) { wait('Working out the print times…', 1); feats.push(TimeModel.features(m.meshes[i], { settings: plan[i].settings, subs: m.meshes[i].subs, lanes: plan[i].lanes, bin: /^bin(?!_labels)/.test(plan[i].part) })); await new Promise(r => setTimeout(r, 0)); }
      if (!mine.stop) made = { key, ...m, feats };
    } catch (e) {
      if (e.message !== 'cancelled') { console.error(e); making = null; if (shape(partsOf()) === key) { wait(`${e.part || 'These parts'} cannot be made here with these settings.${e.part ? ' Change them in the design, or get the other parts under Single parts.' : ''}`); return; } }
    }
    making = null; work(); return;
  }
  const parts = planParts(plan);
  if (view && JSON.stringify(parts) === JSON.stringify(input.parts)) return;
  input = compose(parts); wait('');
  if (view) view.set(input);
  else view = PlanView.mount($('plan'), { input, look: {}, get title() { return G.state.name || 'Print plan'; }, onInput: heard, onFile: file, wayOut, onSteps: G.value('only_bins') ? null : () => aim('steps'), noFiles: () => Host.files === null });
  side();
}

// ---------------------------------------------------------------- the file for one printer
let writing = false;
async function file(id, res, from, say, part) {
  if (writing) { say('One file at a time. Try again in a moment.'); return; }
  if (J) { await fileOf(id, res, from, say, part); return; }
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
    const { L, bytes, ext, type, open } = await G.write3mf(at.map((i, k) => ({ ...plan[i], qty: job.qty[k] })), at.map(i => M.meshes[i]), p.bed, { ...groundOf(p.id), hardware: M.hardware, job, say, to: Where.deal(at.map((i, k) => ({ e: plan[i], qty: job.qty[k] })), Array.from({ length: me.cabinets }, (_, n) => `${Project.now.active}#${n + 1}`), res.printers.slice(0, res.printers.findIndex(q => q.id === id)).flatMap(q => q.plates), job.use.map(i => from.parts[i].id)) });
    const name = `${G.designName()}_${G.fileName(p.name) || 'printer'}${ext}`;
    const r = await Host.files.save({ filename: name, data: new Blob([bytes], { type }) });
    say(Host.said(r, `Saved ${name} with ${L.plates.length} plate${L.plates.length > 1 ? 's' : ''}. ${open.replace(/\.$/, '')}.${L.tip ? ' ' + L.tip : ''}`));
  } catch (e) { console.error(e); say(e.say || 'The file could not be saved. Try again.'); }
  finally { writing = false; }
}

// ---------------------------------------------------------------- the setup in the Print tab
// The automatic settings of a design follow one printer. That is the H3C when there is one: it can print the feet into the bottom panel.
function lead() {
  if (J || Project.held && !me.rows.some(r => r.bed === G.state.bed)) return;                       // (a design that came for another printer waits for a yes: project.js. Every cabinet of an arrangement has a printer of its own, see bedFor)
  const beds = me.rows.map(r => r.bed), to = Project.held ? G.state.bed : beds.includes(G.state.bed) && G.state.chosen ? G.state.bed : beds.includes('h3c') ? 'h3c' : beds[0];
  if (to && (to !== G.state.bed || !G.state.chosen || Project.held)) G.setPrinter(to);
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
function stepper(name, v, lo, hi, change, small = '') { const s = make('div', 'stepper'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', name); const put = n => { const x = Math.max(lo, Math.min(hi, n)); if (x !== v) change(x); }; UI.stepper(s, name, d => put(v + d), t => { if (/^\d+$/.test(t)) put(+t); return ''; })(String(v), small, v <= lo ? 'This is the least' : '', v >= hi ? 'This is the most' : ''); return s; }
const field = (text, el) => { const l = make('label', 'lb', text); l.append(el); return l; };
const timeBox = (v, change) => { const i = make('input'); i.type = 'time'; i.value = clock(v); i.addEventListener('change', () => { if (i.value) change(minutes(i.value)); }); return i; };
function side() {
  if (!on && !J) return;
  // the control that was in use stays in use: it is drawn again at the same spot
  const all = () => [...rooms.querySelectorAll('button,input,select')], had = all().indexOf(document.activeElement), kids = [];
  const refocus = () => { const a = all()[had]; if (had >= 0 && a) a.focus({ preventScroll: true }); $('plansum').textContent = `${printers().map(p => p.name).join(', ')}.${J ? '' : ` ${me.cabinets} cabinet${me.cabinets > 1 ? 's' : ''}.`}`; };
  const rowsChanged = () => { lead(); send(); Experimental.notes(); }, none = !me.rows.length;
  if (none) kids.push(make('h3', '', 'Which printers do you have?'), make('p', 'note', 'Start with one. You can add the others then, and you see what prints where and when it is done.')); else kids.push(make('h3', '', 'My printers'));
  for (const r of me.rows) {
    const d = make('div', 'pr'), top = make('div', 'row'), s = button('printernow', undefined, () => PrinterPick.open({ title: 'Which printer?', from: r.bed, done: k => { if (r.name === nameOf(r.bed)) r.name = nameOf(k); const was = G.others(); r.bed = k; r.places = placesOf(k).places; rowsChanged(); G.respooled(was); } })), three = make('div', 'three'), P = placesOf(r.bed), st = make('span');
    s.setAttribute('aria-label', `${Fit.BEDS[r.bed].name}. Change the printer`); s.innerHTML = PrinterPick.drawing(r.bed); st.append(make('b', '', Fit.BEDS[r.bed].name)); s.append(st);
    top.append(s);
    if (me.rows.length > 1) { const x = button('', 'Remove', () => { const was = G.others(); me.rows = me.rows.filter(q => q !== r); rowsChanged(); G.respooled(was); }); x.setAttribute('aria-label', `Remove ${r.name}`); top.append(x); }
    const n = make('input'); n.type = 'text'; n.maxLength = 30; n.value = unitName(r, 0); n.addEventListener('change', () => { r.name = nameOf(r.bed); setUnit(`p${r.id}-1`, { name: n.value === r.name ? '' : n.value }); send(); });
    const c = make('div'), q = make('div');
    c.append(make('span', 'lb', 'How many'), stepper(`How many ${r.name}`, r.n, 1, 9, v => { r.n = v; send(); }));
    q.append(make('span', 'lb', 'Spool places'), stepper(`Spool places of ${r.name}`, r.places, 1, P.most, v => { const was = G.others(); r.places = v; send(); G.respooled(was); }, r.places === 1 ? Printers.without(r.bed) : ''));
    three.append(...(r.n > 1 ? [] : [field('Your name for it', n)]), c, q); d.append(top, three);
    if (r.n > 1) { const l = make('div', 'pair'); for (let k = 0; k < r.n; k++) { const i = make('input'); i.type = 'text'; i.maxLength = 30; i.value = unitName(r, k); i.addEventListener('change', () => { setUnit(`p${r.id}-${k + 1}`, { name: i.value }); send(); }); l.append(field(`Name of number ${k + 1}`, i)); } d.append(l); } kids.push(d);
  }
  if (!none && narrow.matches && !J) kids.push(button('wide', 'See the plan', () => $('planroom').scrollIntoView({ behavior: 'smooth' })));
  const add = button('wide', none ? 'Choose a printer' : '+ Add a printer', () => PrinterPick.open({ title: none ? 'Which printer do you have?' : 'Which other printer do you have?', done: k => { const was = G.others(); addRow(k); rowsChanged(); G.respooled(was); setTimeout(() => $('addprinter').focus({ preventScroll: true }), 0); } })); add.id = 'addprinter'; add.setAttribute('aria-haspopup', 'dialog'); kids.push(add);
  if (none) { set.open = true; $('plansum').textContent = 'No printer yet'; rooms.replaceChildren(...kids); return; }        // (the rest has nothing to work with yet)
  const note = J ? '' : leadNote(); if (note) kids.push(make('p', 'note', note));
  if (!J) { const cabs = make('div', 'cabs'); cabs.append(make('h3', '', 'How many cabinets?'), stepper('How many cabinets', me.cabinets, 1, 50, v => { me.cabinets = v; send(); })); kids.push(cabs); }
  const steps = bySteps(), codes = steps && window.StepPlan ? StepPlan.codes : input ? [...new Set(input.parts.flatMap(p => [p.body, ...p.subs.map(s => s.fil)]))] : [];
  if (codes.length) {
    kids.push(make('h3', '', 'My spools'), make('p', 'note', J ? 'How many you have of the filaments in these cabinets. The plan says how many more to buy.' : 'How many you have of the filaments in this cabinet.'));
    for (const c of codes) { const f = Filaments.get(c), d = make('div', 'sp'), o = make('i', 'dot'); o.style.setProperty('--c', f.hex); d.append(o, make('span', '', f.label), stepper(`Spools of ${f.label}`, owned(c), 0, J ? 99 : 20, v => { setSpools(c, v); send(); })); kids.push(d); }
  }
  if (steps) { rooms.replaceChildren(...kids); refocus(); return; }        // (how often somebody prints is asked in the plan itself)
  kids.push(make('h3', '', 'When can you change plates?'));
  const seg = make('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'When can you change plates?');
  for (const [v, t] of [[null, 'Any time'], [{ from: 480, to: 1320 }, 'Only some hours']]) { const b = button('', t, () => { if (!!me.awake !== !!v) { me.awake = v; send(); } }); b.setAttribute('aria-pressed', String(!!v === !!me.awake)); seg.append(b); }
  kids.push(seg);
  if (me.awake) { const d = make('div', 'pair'); d.append(field('From', timeBox(me.awake.from, v => { me.awake = { ...me.awake, from: v }; send(); })), field('To', timeBox(me.awake.to, v => { me.awake = { ...me.awake, to: v }; send(); }))); kids.push(d); }
  const st = make('div', 'pair'); st.append(field('First plate starts at', timeBox(start, v => { start = v; send(); }))); kids.push(st);
  rooms.replaceChildren(...kids);
  refocus();
  $('plansum').textContent = `${printers().map(p => p.name).join(', ')}. ${J ? '' : `${me.cabinets} cabinet${me.cabinets > 1 ? 's' : ''}. `}${me.awake ? 'Plates changed only some hours.' : 'Plates changed at any time.'}`;
}
// one more of a model that is there already only counts
function addRow(bed) {
  const r = me.rows.find(r => r.bed === bed);
  if (r) r.n = Math.min(9, r.n + 1); else me.rows.push({ id: Math.max(0, ...me.rows.map(r => r.id)) + 1, bed, name: nameOf(bed), n: 1, places: placesOf(bed).places });
}

// the printer of a design was picked in the settings: it is one of mine now. The only one I have was then the wrong one
function own(bed) {
  if (me.rows.some(r => r.bed === bed)) return; const was = G.others(); if (me.rows.length === 1 && me.rows[0].n === 1 && !Object.keys(((me.rows[0].units || [])[0] || {}).fit3 || {}).length) { const r = me.rows[0], P = placesOf(bed); if (r.name === nameOf(r.bed)) r.name = nameOf(bed); r.bed = bed; r.places = P.places; if (r.units && r.units[0]) { delete r.units[0].loaded; delete r.units[0].plate; } Spools.change(S => Spools.only(S, [])); } else { const only = printers(); addRow(bed); if (only.length === 1) setOff(only[0].id, true); }      // (one that has been calibrated stays in the list with its numbers, but this project is for the new one)
  keep(); if (on || J) { side(); work(); } G.respooled(was);
}
const shown = () => UI.tab === 'Print';
function layout() {
  if (J && seen) { set.classList.toggle('first', !me.rows.length); document.body.classList.remove('planning'); $('planroom').hidden = $('planset').hidden = false; return; }
  const now = on && shown() && me.rows.length > 0;             // (before there is a printer the picture stays, and the Print tab asks for one)
  document.body.classList.toggle('several', on); Experimental.notes(); document.body.classList.toggle('stepwise', on && bySteps()); set.classList.toggle('first', !me.rows.length); document.body.classList.toggle('planning', now); $('planroom').hidden = !now; $('planset').hidden = !on;
  $('oneprinter').setAttribute('aria-pressed', String(!on)); $('several').setAttribute('aria-pressed', String(on && !bySteps())); $('bitbybit').setAttribute('aria-pressed', String(on && bySteps())); $('bitbybit').hidden = !!G.value('only_bins');
  $('h-file').textContent = on ? bySteps() ? 'One drawer at a time' : 'Your print files' : 'Your print file';
}
function turn(to) {
  on = me.open = to;
  if (to) {
    if (start === null) start = now();
    if (G.state.chosen && !J && !me.rows.some(r => r.bed === G.state.bed)) addRow(G.state.bed);      // (the printer chosen under One printer comes along; the ones from before stay)
    side();
  } else closePlan();
  keep(); layout(); if (to) work();
}
{
  const s = make('summary'), t = make('span', '', 'Printers and spools'), m = make('span'); m.id = 'plansum'; t.append(m); s.append(t); set.append(s, rooms);
  $('planset').append(set);
  const w = make('div'), b = make('progress'), p = make('div'); w.id = 'planwait'; w.setAttribute('role', 'status'); w.append(make('p'), b, button('', 'Stop', e => { if (!J) return; if (J.making) { J.making.user = J.making.stop = true; Engine.stop(); return; } if (e.target.textContent === 'Start over') { J.mem.made = {}; J.mem.done = {}; } planJob(); })); w.hidden = true; b.max = 1; p.id = 'plan'; $('planroom').append(w, p);
}
// goal 'steps': one drawer at a time; else the plan for several printers, with the goal it had
let fast = '';
const several = goal => { const steps = goal === 'steps'; if (on && steps === bySteps()) return; const first = !kept(); if (steps && me.goal !== 'steps') { fast = me.goal; me.goal = 'steps'; } else if (!steps && me.goal === 'steps') me.goal = fast; if (on) { closePlan(); input = null; } turn(true); if (first && !steps) set.open = true; };
// Somebody who prints here for the first time, on one printer, starts with some bins or one drawer: that is of use the same day, and shows whether it fits before the rest is printed.
// Whoever has chosen a way to print keeps it.
const firstTime = () => { if (!on && !kept() && shown() && G.state.chosen && !G.value('only_bins') && G.pick.mode === 'all') { several('steps'); return true; } return false; };
$('several').addEventListener('click', () => several()); $('bitbybit').addEventListener('click', () => several('steps'));
$('oneprinter').addEventListener('click', () => { if (on) turn(false); });
$('moreprinters').addEventListener('click', () => { UI.show('Print'); if (window.PrintRoom) PrintRoom.ask.printers(); else { several(); $('several').focus(); } });
// the plan has an Undo of its own; the keys mean that one while the plan is on the screen
addEventListener('keydown', e => {
  if (!(document.body.classList.contains('planning') || J && seen) || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'z' || /^(text|search|number)$/.test(e.target.type || '') || document.querySelector('dialog[open]')) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (view) view.undo();
}, true);
G.on.tab = () => {
  if (J) return;
  if (making && !shown()) { making.stop = true; Engine.stop(); }          // the picture needs the engine now
  if (firstTime()) return;
  layout(); if (on) { side(); work(); }
};
const changed = G.on.changed; let soon = 0;
G.on.changed = () => { changed(); if (firstTime()) return; if (on && !J) { clearTimeout(soon); soon = setTimeout(() => { layout(); side(); work(); }, 300); } };
const ready = G.on.ready; G.on.ready = () => { ready(); if (me.open && !J) turn(true); };
// ---------------------------------------------------------------- an arrangement of different cabinets
// PrintPlan.set(job): { id, name, items: [{ id, name, state, qty }], extras: [{ part: 'sbs_key' | 'sbs_tall_key' | 'sbs_plug' | a part of the floor base (plater.js: basePlan), qty, id, over: settings }] }, or null: the design on the screen again
// PrintPlan.show(true, { setup, plan }): the elements that take the printers and the plan. show(false): they go back, and nothing is worked on.
// PrintPlan.on.job(s): { phase: 'printers' | 'making' | 'planning' | 'ready' | 'error', text, part: 0..1, plates, printed, minutes, cabinets: [{ id, name, copy, done }] }
const KEEP = 'gfd-set-', FILE_PLATES = 12, FILE_SIZE = navigator.maxTouchPoints > 1 ? 8e5 : 1.5e6;      // one file: at most this many plates and triangles, so that it opens well and an iPad can make it
const heardBy = { job: null }, homes = [], soft = { t: 0 }; let seen = false, serial = 0;
const tell = (phase, text = '', part) => {
  if (!heardBy.job || !J) return; const res = view && view.result, P = res ? res.printers.flatMap(p => p.plates) : [];
  try { heardBy.job({ phase, text, part, plates: P.length, printed: P.filter(x => J.mem.done[x.key]).length, minutes: res ? res.minutes : 0, cabinets: res && input.sets ? input.sets.map((s, i) => ({ id: s.item, name: s.name, copy: s.copy, done: res.cabinets[i] ? res.cabinets[i].done : null })) : [] }); } catch (e) { console.error(e); }
};

// ---- the planner in a worker, one job after the other; what the menu of a spool place asks comes first
const remote = (() => {
  let w = null, cur = null, line = [], n = 0, held = false, broken = false;
  const next = () => { if (held || cur || !line.length) return; cur = line.shift(); start1(cur); };
  function start1(j) {
    if (!w && !broken) try {
      w = new Worker(document.querySelector('script[src*="planner.js"]').src);
      w.onmessage = ({ data: m }) => { const j = cur; if (!j || m.id !== j.id) return; if (m.progress !== undefined) j.progress = m.progress; if (m.first) j.first = m.first; if (m.error) { console.error(m.error); j.error = m.error; } if (m.done !== undefined) j.done = m.done; if (m.done !== undefined || m.error) { cur = null; next(); } };
      w.onerror = e => { console.error(e.message || 'the planner could not start'); w = null; broken = true; if (cur) start1(cur); };
    } catch (e) { broken = true; }
    if (w) { w.postMessage({ id: j.id, kind: j.kind, input: j.input, from: j.from, res: j.res, at: j.at }); return; }
    // (no worker: in the page, in small steps)
    const s = j.kind === 'search' ? Planner.search(j.input, j.from ? { from: j.from } : {}) : j.kind === 'suggest' ? Planner.suggest(j.input, j.res) : { step: () => true, list: () => Planner.effects(j.input, j.res, j.at) };
    const go = () => { if (cur !== j) return; try { const end = s.step(12) || j.enough; if (end) { j.done = j.kind === 'search' ? s.result() : s.list(); cur = null; next(); return; } j.progress = s.progress || 0; if (j.kind === 'search' && !j.first) j.first = s.result(); } catch (e) { console.error(e); j.error = String(e); cur = null; next(); return; } setTimeout(go, 0); };
    go();
  }
  const add = (j, urgent) => {
    Object.assign(j, { id: ++n, progress: 0, first: null, done: undefined, step() { if (j.error) throw new Error(j.error); return j.done !== undefined; }, result: () => j.done || j.first, list: () => j.done,
      stop() { line = line.filter(x => x !== j); if (cur === j) { if (w) w.postMessage({ stop: j.id }); cur = null; next(); } }, take() { j.enough = true; if (cur === j && w) w.postMessage({ take: j.id }); } });
    if (urgent && cur) { const c = cur; if (w) w.postMessage({ stop: c.id }); cur = null; line.unshift(j, c); } else if (urgent) line.unshift(j); else line.push(j);
    next(); return j;
  };
  return { search: (input, from) => add({ kind: 'search', input, from }), suggest: (input, res) => add({ kind: 'suggest', input, res }), effects: (input, res, at) => add({ kind: 'effects', input, res, at }, true),
    hold(v) { held = v; if (v && cur) { line.unshift(cur); cur = null; if (w) { w.terminate(); w = null; } } else if (!v) next(); }, end() { line = []; cur = null; if (w) { w.terminate(); w = null; } } };
})();

// ---- the parts
// the printer a cabinet is set up for: one that can print rubber feet into the bottom, else its own, else the first one that is big enough
function bedFor(state) {
  const has = [...new Set(me.rows.map(r => r.bed))], order = [...new Set(['h3c', state.bed, ...has])].filter(b => has.includes(b));
  const big = bed => { if ((state.params || {}).only_bins) return true; const get = G.valueOf({ ...state, bed }), s = Fit.sizes(get, get('grid_width'), get('grid_depth'), get('num_drawers'), get('bin_units')); return [s.panel, s.back, s.side, ...(s.one ? [s.one] : [])].every(x => Fit.fits(Fit.BEDS[bed], x)); };
  return order.find(big) || order[0];
}
const valuesOf = (st, over) => { const get = G.valueOf(st); return { ...Object.fromEntries(G.params.map(p => [p.name, get(p.name)])), sbs_tall: false, ...over }; };
const NAMES = { sbs_key: 'JOINING KEY', sbs_tall_key: 'TALL JOINING KEY', sbs_plug: 'JOINING PLUG' };
// what one item needs: { st, over, plan, key }; over: settings that differ from its own
function entriesOf(job, src, look) {
  const item = job.items.find(i => i.id === src.item), bed = bedFor(item.state), st = { ...item.state, bed, join: false };
  const over = { ...(src.extra ? { sbs_enable: true, ...src.over } : {}), ...(look ? lookSettings(look, G.valueOf(st)) : {}) }, v = valuesOf(st, over);
  const plan = src.extra ? [{ drawer: 0, name: NAMES[src.extra] || src.extra, ...Plater.basePlan(v, Plater.softOf({ paint: st.paint, bed })).find(e => e.part === src.extra), part: src.extra, qty: src.qty }] : Plater.partsPlan(v, { paint: st.paint, bed });
  return { st, over, plan, key: JSON.stringify([src.extra || '', G.params.filter(p => Labels.of(p).group !== 'view').map(p => v[p.name]), plan.map(e => [partId(e), (e.subs || []).map(s => s.part)])]) };
}
// The meshes: only as many as fit in this budget (triangles) stay; the others are made again for a file
const meshes = new Map(), KEEP_TRIANGLES = navigator.maxTouchPoints > 1 ? 2e6 : 6e6; let held = 0;
const weight = m => m.T.length / 3 + (m.subs || []).reduce((a, s) => a + s.T.length / 3, 0);
function stow(k, m) { if (meshes.has(k)) return; meshes.set(k, m); held += weight(m); for (const [q, x] of meshes) { if (held <= KEEP_TRIANGLES || q === k) break; meshes.delete(q); held -= weight(x); } }
const kinds = new Map();               // key of entriesOf -> [{ w, d, feat, tri, form }] and the hardware
// Numbers that describe a shape and do not depend on how it is cut into triangles: two parts with the same ones are the same part
function form(m) {
  const V = m.V, T = m.T, o = new Float64Array(15);
  for (let i = 0; i < T.length; i += 3) {
    const a = 3 * T[i], b = 3 * T[i + 1], c = 3 * T[i + 2], ax = V[a], ay = V[a + 1], az = V[a + 2], bx = V[b], by = V[b + 1], bz = V[b + 2], cx = V[c], cy = V[c + 1], cz = V[c + 2];
    const v = (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6, x = ax + bx + cx, y = ay + by + cy, z = az + bz + cz;
    const s = Math.hypot((by - ay) * (cz - az) - (bz - az) * (cy - ay), (bz - az) * (cx - ax) - (bx - ax) * (cz - az), (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) / 2;
    o[0] += v; o[1] += s; o[2] += v * x / 4; o[3] += v * y / 4; o[4] += v * z / 4;
    o[5] += v * (ax * ax + bx * bx + cx * cx + x * x) / 20; o[6] += v * (ay * ay + by * by + cy * cy + y * y) / 20; o[7] += v * (az * az + bz * bz + cz * cz + z * z) / 20;
    o[8] += v * (ax * ay + bx * by + cx * cy + x * y) / 20; o[9] += v * (ay * az + by * bz + cy * cz + y * z) / 20; o[10] += v * (ax * az + bx * bz + cx * cz + x * z) / 20;
    o[11] += s * x / 3; o[12] += s * y / 3; o[13] += s * z / 3; o[14] += s * z * z / 9;
  }
  return [...m.size, ...o];
}
// as lengths: moments are compared relative to the size of the part, to a few thousandths of a millimeter
function alike(a, b) {
  if (a.length !== b.length) return false;
  for (let n = 0; n < a.length; n += 18) {
    const R = Math.hypot(a[n], a[n + 1], a[n + 2]) / 2 + 1, vol = Math.abs(a[n + 3]) + 1, area = a[n + 4] + 1, near = (i, s) => Math.abs(a[n + i] - b[n + i]) <= s;
    if (![0, 1, 2].every(i => near(i, 0.01)) || !near(3, Math.min(2e-5 * vol, 0.4)) || !near(4, 1e-4 * area) || ![5, 6, 7].every(i => near(i, 2e-5 * vol * R)) || ![8, 9, 10, 11, 12, 13].every(i => near(i, 4e-5 * vol * R * R)) || ![14, 15, 16].every(i => near(i, 1e-4 * area * R)) || !near(17, 2e-4 * area * R * R)) return false;
  }
  return true;
}
const hash = t => { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < t.length; i++) { a = Math.imul(a ^ t.charCodeAt(i), 0x01000193); b = Math.imul(b ^ t.charCodeAt(i), 0x85ebca6b) ^ b >>> 13; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
// makes what is missing of this item's parts; pick: only these entries
async function makeOf(E, pick, say, stopped) {
  const need = E.plan.filter(e => pick(e) && !meshes.has(E.key + partId(e))); if (!need.length) return;
  const m = await G.makeParts(need, E.over, (i, e) => say(i, need.length, e), stopped, E.st);
  need.forEach((e, i) => stow(E.key + partId(e), m.meshes[i])); return m;
}
const looseName = job => { const x = job.extras || [], base = x.some(e => e.over), keys = x.some(e => !e.over); return base ? keys ? 'Floor bases and joining keys' : 'Floor bases' : 'Joining keys'; };
const LOOSE = /^(labels|handles)/, placesFor = (job, src) => { if (src.extra) return ['']; const i = job.items.find(i => i.id === src.item); return Array.from({ length: i.qty }, (_, n) => i.cabs && i.cabs[n] ? `${i.cabs[n]}#1` : `${i.id}#${n + 1}`); };      // (as in printed.js)
// the parts of all cabinets for the planner: the same part of several cabinets is one entry. sets: one for each cabinet, and one for the loose keys
function gather(job, all) {
  const parts = [], sets = [], needs = [], twins = new Map(); for (const i of job.items) twins.set(i.name, (twins.get(i.name) || 0) + 1);
  const seen = new Map(), names = new Map(job.items.map(i => { const n = (seen.get(i.name) || 0) + 1; seen.set(i.name, n); return [i.id, twins.get(i.name) > 1 ? `${i.name} (${n})` : i.name]; }));
  for (const { src, E, K } of all) {
    const code = JSON.stringify(G.onBack(E.st) || '');      // what stands on the outside of the back: another code is another part
    const fil = (part, piece) => { const o = Paint.ofPart(part, piece); return Paint.filament(E.st.paint, o.k, o.what, E.st.bed); }, need = {};
    E.plan.forEach((e, i) => {
      const k = K.parts[i], x = { name: e.name, w: k.w, d: k.d, solid: k.solid, body: fil(e.part, e.piece), subs: (e.subs || []).map(s => ({ fil: fil(s.part, e.piece), part: s.part, ...markOf(s) })), feetIn: (e.subs || []).some(s => /^(cabinet_bottom_feet|cover_band)$/.test(s.part)) };
      const sign = JSON.stringify([e.part, e.name, e.settings, x.body, x.subs, ...(e.part === 'cabinet_back' ? [code] : [])]); let p = parts.find(q => q.sign === sign && alike(q.form, k.form));
      if (!p) {
        let id = partId(e) + '-' + hash(sign + k.form.slice(0, 5).map(v => Math.round(v)).join()); while (parts.some(q => q.id === id)) id += 'x';
        parts.push(p = { id, ...x, qty: 0, feat: k.feat, tri: k.tri, from: { ...src, part: partId(e) }, sign, form: k.form, base: e.name, of: [] });
      }
      know(p.id, k.form); need[p.id] = (need[p.id] || 0) + e.qty; for (const c of placesFor(job, src)) needs.push({ id: p.id, part: src.extra || e.part, name: e.name, qty: e.qty, cab: c, colors: [x.body, ...x.subs.map(s => s.fil)], ...(e.ks ? { at: e.per || Object.fromEntries(e.ks.map(k => [k, 1])) } : {}), ...(LOOSE.test(e.part) ? { covers: covers(e.part, valuesOf(E.st, E.over), (e.label ?? e.one) === undefined ? undefined : [e.label ?? e.one]) } : {}) }); p.qty += e.qty * (src.extra ? 1 : job.items.find(i => i.id === src.item).qty); const o = src.extra ? '' : names.get(src.item); if (!p.of.includes(o)) p.of.push(o);
    });
    if (src.extra) { let s = sets.find(s => s.loose); if (!s) sets.push(s = { item: '', name: looseName(job), copy: 1, of: 1, loose: true, need: {} }); for (const id in need) s.need[id] = (s.need[id] || 0) + need[id]; }
    else { const n = job.items.find(i => i.id === src.item).qty; for (let c = 1; c <= n; c++) sets.push({ item: src.item, name: names.get(src.item), copy: c, of: n, need: { ...need }, cab: placesFor(job, src)[c - 1] }); }
  }
  // parts with the same name that are not the same: with the name of their cabinet
  const by = new Map(); for (const p of parts) (by.get(p.base) || by.set(p.base, []).get(p.base)).push(p);
  for (const l of by.values()) if (l.length > 1) for (const p of l) {
    const short = p.of.length > 3 ? `${p.of.slice(0, 2).join(', ')} and ${p.of.length - 2} more` : p.of.join(', '), clear = l.every(q => q === p || q.of.length < 4 || q.of.slice(0, 2).join() !== p.of.slice(0, 2).join()), who = clear ? short : p.of.join(', '), [, head, tail] = /^([^(+]+?)( *[(+].*)?$/.exec(p.base) || [0, p.base, ''];
    if (who) p.name = /^ *\(/.test(tail || '') ? `${head} (${who}, ${tail.trim().slice(1)}` : `${head} (${who})${tail || ''}`;
  }
  return { parts: parts.map(({ sign, form, base, of, ...p }) => p), sets, needs };
}
// every part as Printed.check wants it, and what of it is printed. The ticked plates of the plan on the screen are not counted: they are still in that plan
const needsNow = () => J && J.needs ? J.needs.map(n => ({ ...n, form: J.forms[n.id] })) : null, checkNow = () => Printed.check(needsNow() || [], { without: Object.values(J.mem.done) });
const madeNow = () => { const o = {}; if (J.needs) for (const n of checkNow().needs) if (n.printed) o[n.id] = (o[n.id] || 0) + n.printed; return o; };
// less what is printed already
function restOf() {
  const by = new Map(); for (const r of checkNow().rows) if (r.left) { const n = by.get(r.cab) || by.set(r.cab, {}).get(r.cab); n[r.id] = (n[r.id] || 0) + r.left; }
  const sets = J.sets.map(s => ({ ...s, need: by.get(s.cab || '') || {} })).filter(s => Object.keys(s.need).length), want = {}; for (const s of sets) for (const id in s.need) want[id] = (want[id] || 0) + s.need[id];
  return { cabinets: 1, sets, parts: J.parts.filter(p => want[p.id]).map(p => ({ ...p, qty: want[p.id] })) };
}
const lookOf = l => l && (l.names || l.symbols) ? l : null;

// ---- the plan
const signOf = job => hash(JSON.stringify([job.items.map(i => { const s = { ...i.state }; for (const k of ['name', 'join', 'preset', 'shelf', 'told', 'chosen']) delete s[k]; return [i.id, i.name, i.qty, bedFor(i.state), s]; }), job.extras]));
const slotOf = job => KEEP + hash(String(job.id === undefined ? job.name : job.id));
function readJob(job) { try { const o = JSON.parse(localStorage.getItem(slotOf(job)) || 'null'); return o && o.v === 1 ? o : null; } catch (_) { return null; } }
// kept on this device: the plan with the parts it is for, so that it is there at once next time, and which plates are printed
function saveJob() {
  if (!J) return; const k = slotOf(J.job), known = view && input && input.sets && view.known, o = { v: 1, at: Date.now(), sign: J.sign, mem: J.mem, parts: J.parts, sets: J.sets, needs: J.needs, forms: J.forms, ...(known ? { input, known } : {}) };
  if (!J.parts && !Object.keys(J.mem.done).length && !J.mem.goal && !Object.keys(J.mem.work).length) return;
  for (const t of [o, { ...o, known: known && { res: known.res, others: [], sug: known.sug } }]) { try { localStorage.setItem(k, JSON.stringify(t)); return; } catch (_) { /* full: without the oldest of the others */
    try { const old = Object.keys(localStorage).filter(x => x.startsWith(KEEP) && x !== k).map(x => ({ x, at: (JSON.parse(localStorage.getItem(x) || '{}') || {}).at || 0 })).sort((a, b) => a.at - b.at); while (old.length) { localStorage.removeItem(old.shift().x); try { localStorage.setItem(k, JSON.stringify(t)); return; } catch (_) { /* go on */ } } } catch (_) { return; } } }
}
function setJob(job) {
  clearTimeout(soft.t);
  if (!job || !job.items || !job.items.some(i => i.qty > 0)) { if (J) { saveJob(); drop(); J = null; input = null; if (!seen) { layout(); if (on) { side(); work(); } } else { wait(''); $('plan').hidden = true; } } return; }
  const next = copy({ id: job.id, name: job.name || 'Print plan', items: job.items.filter(i => i.qty > 0), extras: (job.extras || []).filter(x => x.qty > 0) }), same = J && slotOf(J.job) === slotOf(next);
  if (same && JSON.stringify(J.job) === JSON.stringify(next)) return;
  if (!same) { if (J) saveJob(); else if (making) { making.stop = true; Engine.stop(); } drop(); const was = readJob(next); J = { job: next, mem: { goal: '', work: {}, done: {}, ...((was || {}).mem || {}) }, parts: null, sets: null, needs: null, forms: null, sign: '', was }; input = null; older(was); }
  else {                                // changed: what is printed stays printed, the rest is planned again
    if (view && input && Object.keys(J.mem.done).length) fold();
    J.job = next;
  }
  if (seen) soft.t = setTimeout(planJob, 300);
}
function drop() { serial++; if (J && J.making) { J.making.stop = true; Engine.stop(); } remote.end(); closePlan(); wait(''); }
function show(to, at) {
  if (to) {
    if (!homes.length) for (const id of ['planset', 'planroom']) { const mark = document.createComment(id); $(id).before(mark); homes.push([id, mark]); }
    if (at && at.setup && $('planset').parentNode !== at.setup) at.setup.append($('planset')); if (at && at.plan && $('planroom').parentNode !== at.plan) at.plan.append($('planroom'));
    const had = seen; seen = true; if (start === null) start = now(); if (!me.rows.length && G.state.chosen) { addRow(G.state.bed); keep(); }
    if (!J) return; if (!had) closeOwn(); layout(); side(); remote.hold(false); clearTimeout(soft.t); soft.t = setTimeout(planJob, had ? 300 : 0);
  } else if (seen) {
    seen = false; clearTimeout(soft.t); saveJob(); if (J && J.making) { J.making.stop = true; Engine.stop(); } remote.hold(true);
    for (const [id, mark] of homes) mark.after($(id)); if (J) { $('planroom').hidden = $('planset').hidden = true; } else { layout(); if (on) { side(); work(); } }
  }
}
function closeOwn() { if (!(view && input && input.sets)) closePlan(); }
// printed plates of the plan on the screen are parts that are there from now on, and no plates of the next plan
function fold() { J.mem.done = {}; start = now(); return madeNow(); }
// done: { key of a plate in this plan: its id in the record }
const platesOf = () => view && view.result ? view.result.printers.flatMap(p => p.plates.map(x => ({ x, p }))) : [];
const ticks = { has: k => !!J.mem.done[k], set(keys, v) {
  inside = true; try {
    if (!v) { Printed.take(keys.map(k => J.mem.done[k]).filter(Boolean)); for (const k of keys) delete J.mem.done[k]; }
    else { const rows = Printed.check(needsNow() || []).rows, L = platesOf().filter(({ x }) => keys.includes(x.key) && !J.mem.done[x.key]), ids = Printed.put(L.map(({ x, p }) => ({ key: x.key, title: x.name, printer: p.id, state: 'printed', ended: Date.now(), minutes: x.minutes, parts: Printed.share(x.parts, rows) }))); L.forEach(({ x }, i) => { J.mem.done[x.key] = ids[i]; }); }
  } finally { inside = false; } saveJob(); tell('ready'); } };
let inside = false;
// the record was changed somewhere else (one drawer at a time, another tab): what is printed no more is not ticked, and the rest is planned again
Printed.on(() => { if (inside || !J || !J.needs || bySteps()) return; const ids = new Set(Printed.now.plates.map(x => x.id)); for (const [k, id] of Object.entries(J.mem.done)) if (!ids.has(id)) delete J.mem.done[k]; saveJob(); if (seen) soft.t = setTimeout(planJob, 0); });
// what was ticked before there was one record for all: mem.made { id of a part: how many }, mem.done { key of a plate: 1 }
function older(was) {
  if (!was || !was.mem) return; const { made = {}, done = {} } = was.mem, name = new Map((was.parts || []).map(p => [p.id, p])), part = (id, qty) => { const p = name.get(id); return { id, qty, part: Printed.kindOf(id), name: p ? p.name : '', ...(p ? { colors: [p.body, ...p.subs.map(s => s.fil)] } : {}) }; };
  delete J.mem.made; const old = Object.entries(done).filter(([, v]) => v === 1).map(([k]) => k); for (const k of old) delete J.mem.done[k]; if (!old.length && !Object.keys(made).length) return;
  const P = was.known && was.known.res ? was.known.res.printers.flatMap(p => p.plates.map(x => ({ x, p }))) : [], L = P.filter(({ x }) => old.includes(x.key)), l = L.map(({ x, p }) => ({ key: x.key, title: x.name, printer: p.id, ended: was.at, parts: x.parts.map(e => part(e.id, e.qty)) }));
  inside = true; try { const ids = Printed.put([...l, ...(Object.keys(made).length ? [{ title: 'Printed before', ended: was.at, parts: Object.entries(made).map(([id, q]) => part(id, q)) }] : [])]); L.forEach(({ x }, i) => { if (ids[i]) J.mem.done[x.key] = ids[i]; }); } finally { inside = false; } saveJob1(was);
}
// (the old list is in the record now: it must not be counted twice)
const saveJob1 = was => { try { localStorage.setItem(slotOf(J.job), JSON.stringify({ ...was, mem: J.mem })); } catch (_) { /* full */ } };
// a printer's plates in files
function chunks(p, from) {
  const tri = new Map(from.parts.map(e => [e.id, e.tri || 0])), out = []; let a = 0, w = 0;
  p.plates.forEach((x, i) => { const t = x.parts.reduce((s, e) => s + e.qty * tri.get(e.id), 0); if (i > a && (i - a >= FILE_PLATES || w + t > FILE_SIZE)) { out.push({ from: a, to: i }); a = i; w = 0; } w += t; });
  if (p.plates.length) out.push({ from: a, to: p.plates.length });
  return out;
}
const again = () => ({ ...compose(J.parts), start });
async function planJob() {
  if (!J || !seen) return;
  if (!me.rows.length) { closePlan(); side(); tell('printers'); return; }
  if (bySteps()) { if (J.making) { J.making.stop = true; Engine.stop(); } if (view) closePlan(); wait(''); $('plan').hidden = false; input = null; StepPlan.show(); return; }
  if (window.StepPlan) StepPlan.close();
  if (G.engine === 'loading') { wait('Getting ready…'); soft.t = setTimeout(planJob, 300); return; }
  const job = J.job, sign = signOf(job), was = J.was; J.was = null;
  if (was && was.sign === sign && was.parts && was.needs && was.forms && !J.parts) {                    // from last time
    J.parts = was.parts; J.sets = was.sets; J.needs = was.needs; J.forms = was.forms; J.sign = sign;
    if (was.known && was.input) {
      const going = Object.keys(J.mem.done).length > 0; if (going) start = was.input.start; const next = again();
      if (same(next, was.input) && (going || !me.awake)) { if (!going) was.known.res.start = start; else next.start = was.input.start; openView(next, was.known); return; }
      // other printers or spools than then: what is printed counts, the rest is planned again
      if (going) fold();
    }
  }
  if (J.sign !== sign || !J.parts) {
    if (J.making) { if (J.making.sign === sign) return; J.making.stop = true; Engine.stop(); while (J && J.making) await new Promise(r => setTimeout(r, 50)); if (!J || J.job !== job || !seen) return; }
    const mine = J.making = { sign, stop: false }, stopped = () => mine.stop; if (!view) wait('Getting ready…'); remote.hold(true);
    let bad = null;
    try {
      const srcs = [...job.items.map(i => ({ item: i.id })), ...job.extras.map(x => ({ item: job.items.some(i => i.id === x.id) ? x.id : job.items[0].id, extra: x.part, qty: x.qty, over: x.over }))], all = [];
      for (const src of srcs) all.push({ src, E: entriesOf(job, src) }); { const slow = all.filter(x => x.E.plan.some(e => e.late)); if (slow.length) { await G.patterns(slow.map(x => x.E.st)); for (const x of slow) x.E = entriesOf(job, x.src); } }
      const todo = [...new Map(all.filter(x => !kinds.has(x.E.key)).map(x => [x.E.key, x])).values()], total = todo.reduce((a, x) => a + x.E.plan.length, 0); const cabs = todo.filter(x => !x.src.extra).length; let before = 0, k = 0;
      for (const { E, src } of todo) {
        const name = src.extra ? src.over ? 'the floor base' : 'the keys' : job.items.find(i => i.id === src.item).name; k++;
        bad = name; const parts = [], text = i => `Making the parts to see how long they take. ${name}: part ${i} of ${E.plan.length}${!src.extra && cabs > 1 ? ` (${k} of ${cabs} different cabinets)` : ''}`;
        const m = await G.makeParts(E.plan, E.over, i => { const s = (before + i) / total; view ? tell('making', text(i + 1), s) : wait(text(i + 1), s, true); tell('making', text(i + 1), s); }, stopped, E.st);
        for (let i = 0; i < E.plan.length; i++) {
          const x = m.meshes[i], e = E.plan[i]; parts.push({ w: x.size[0], d: x.size[1], solid: Plater.solidOf(x), tri: weight(x), form: [x, ...x.subs].flatMap(form), feat: TimeModel.features(x, { settings: e.settings, subs: x.subs, lanes: e.lanes, bin: /^bin(?!_labels)/.test(e.part) }) });
          stow(E.key + partId(e), x); await new Promise(r => setTimeout(r, 0)); if (mine.stop) throw new Error('cancelled');
        }
        kinds.set(E.key, { parts, hardware: m.hardware }); if (kinds.size > 60) kinds.delete(kinds.keys().next().value); before += E.plan.length;
      }
      if (mine.stop) throw new Error('cancelled');
      Object.assign(J, gather(job, all.map(x => ({ ...x, K: kinds.get(x.E.key) })))); J.forms = Object.fromEntries(J.parts.map(p => [p.id, forms.get(p.id)])); J.sign = sign;
    } catch (e) {
      if (J) J.making = null;
      if (e.message !== 'cancelled') { console.error(e); closePlan(); wait(`${e.part || 'The parts'} of ${bad || 'these cabinets'} cannot be made here with ${e.part ? 'these' : 'their'} settings.`); tell('error', $('planwait').querySelector('p').textContent); }
      else if (mine.user) { wait('Stopped. Nothing is planned yet.', undefined, 'Go on'); }
      remote.hold(!seen); return;
    }
    J.making = null; remote.hold(!seen); if (!seen) { saveJob(); return; }
  }
  if (!view && Object.keys(J.mem.done).length) fold();      // (the plan they were ticked in is not there any more)
  const next = again(); if (view && same(next, input)) { side(); return; }
  if (view && Object.keys(J.mem.done).length) { fold(); openView(again()); return; }
  openView(next);
}
const same = (a, b) => { const k = o => JSON.stringify(Object.entries({ ...o, start: me.awake ? o.start : 0, setup: 0 }).filter(e => e[1] !== undefined).sort((x, y) => x[0] < y[0] ? -1 : 1)); return k(a) === k(b); };
function openView(next, known) {
  input = next; wait('');
  if (!next.parts.length) { closePlan(); $('plan').hidden = true; wait('Everything is printed.', undefined, 'Start over'); tell('ready'); return; }
  if (view) view.set(input);
  else view = PlanView.mount($('plan'), { input, look: {}, get title() { return J ? J.job.name : 'Print plan'; }, onInput: heard, onFile: file, wayOut, onKnown: saveJob, onSteps: () => aim('steps'), noFiles: () => Host.files === null,
    many: { ...remote, known, ticks, files: chunks, writing: () => writing ? file.at : '', cancel: () => { file.stop = true; Engine.stop(); }, started: () => !!J && Object.keys(J.mem.done).length > 0, made: i => Object.values((i.setup || {}).made || {}).reduce((a, n) => a + n, 0),
      // printed plates out of a new input; everything there is to print again
      before(next) { const made = fold(), x = restOf(); return { ...next, ...x, start, setup: { ...next.setup, made } }; },
      forget(next) { inside = true; try { Printed.clear(); } finally { inside = false; } J.mem.done = {}; start = now(); return { ...next, ...restOf(), start, setup: { ...next.setup, made: {} } }; } } });
  side(); watch(++serial);
}
// tells the page how far it is, and keeps the plan when it is there
function watch(mine) {
  if (mine !== serial || !J || !view) return;
  const r = view.running, b = view.busy; if (seen) { if (r || !view.result) tell('planning', 'Working out the plan', r ? r.progress : 0); else if (watch.had !== view.result) { watch.had = view.result; saveJob(); tell('ready'); } }
  setTimeout(watch, b ? 300 : 1000, mine);
}
// ---- one file with some plates of one printer
async function fileOf(id, res, from, say, part = 0) {
  writing = true; file.at = id + part; file.stop = false;
  try {
    if (!await G.savable(say)) { say('This device cannot save files.'); return; }
    const p = from.printers.find(q => q.id === id), q = res.printers.find(q => q.id === id), F = chunks(q, from), f = F[part], job = Planner.file(from, res, id, [f.from, f.to]), look = lookOf(from.look), here = J.job, stopped = () => file.stop;
    const plan = [], M = [], hardware = [], groups = new Map(); let n = 0;
    job.use.forEach((i, k) => { const s = from.parts[i].from, g = JSON.stringify([s.item, s.extra]); (groups.get(g) || groups.set(g, []).get(g)).push({ i, k, s }); });
    for (const l of groups.values()) {
      const E = entriesOf(here, l[0].s, look), m = await makeOf(E, e => l.some(x => x.s.part === partId(e)), (i, c) => say(`Making the parts: ${n + i + 1} of ${job.use.length}`), stopped);
      if (m) hardware.push(...m.hardware); n += l.length;
      for (const { i, k, s } of l) {
        const e = E.plan.find(e => partId(e) === s.part), x = from.parts[i], subs = x.subs.map((s, j) => ({ s, j })).filter(({ s }) => !(s.words && from.look.names) && !(s.use && from.look.symbols)), mesh = meshes.get(E.key + s.part);
        if (!e || !mesh || (e.subs || []).map(s => s.part).join() !== subs.map(o => o.s.part).join()) throw new Error('the parts of the plan and of the cabinets differ');
        plan[k] = { ...e, name: x.name, qty: job.qty[k] }; M[k] = mesh; job.parts[k] = { ...job.parts[k], subs: subs.map(o => job.parts[k].subs[o.j]) };
      }
    }
    say('Making the file…'); await new Promise(r => setTimeout(r, 30));
    const { L, bytes, ext, type, open } = await G.write3mf(plan, M, p.bed, { ...groundOf(p.id), hardware: [...new Set(hardware)], job, stream: true, say, to: Where.rows(job.use.map(i => from.parts[i].id), job.qty, checkNow().rows, [...res.printers.slice(0, res.printers.indexOf(q)).flatMap(x => x.plates), ...q.plates.slice(0, f.from)]), title: here.name, description: `Plates ${f.from + 1} to ${f.to} of ${q.plates.length} for ${p.name}, from the print plan ${here.name}.` });
    if (file.stop) throw new Error('cancelled');
    const name = `${G.fileName(here.name) || 'cabinets'}_${G.fileName(p.name) || 'printer'}${F.length > 1 ? f.to > f.from + 1 ? `_plates_${f.from + 1}-${f.to}` : `_plate_${f.to}` : ''}${ext}`;
    const r = await Host.files.save({ filename: name, data: new Blob([bytes], { type }) });
    writing = false; say(Host.said(r, `Saved ${name}, ${(bytes.size / 1e6 || bytes.length / 1e6).toFixed(0)} MB. ${open.replace(/\.$/, '')}.${L.tip ? ' ' + L.tip : ''}`));
  } catch (e) { writing = false; if (e.message === 'cancelled' || file.stop) say('Cancelled.'); else { console.error(e); say(e.say || 'The file could not be saved. Try again.'); } }
  finally { writing = false; }
}
Host.filesKnown.then(() => { if (view) view.redraw(); });
window.PrintPlan = { get ready() { return me.rows.length > 0; }, get beds() { return on ? me.rows.map(r => r.bed) : []; }, get steps() { return on && bySteps(); }, turn, get view() { return view; }, get input() { return input; }, get parts() { return made; }, get cut() { return cut; }, get busy() { return !!making || writing || !!(view && view.busy); },
  set: setJob, show, on: heardBy, get job() { return J && J.job; },
  // for stepplan.js
  kit: { stepper, wayOut, unitOf, setUnit, setOff, barred, PLATES, groundOf, holdOf, setHold(v) { me.hold = ['easy', 'snug'].includes(v) ? v : ''; keep(); }, NOZZLE, own, rows: () => me.rows, setSpools, owned, short, reel, addRow(bed) { addRow(bed); send(); }, rowsChanged: () => send(), nameOf, get room() { return room; }, set room(v) { if (room === v) return; room = v; layout(); }, know, covers, needs: needsNow, get me() { return me; }, get J() { return J; }, get host() { return $('plan'); }, bySteps, aim, side, tell, partId, markOf, form, alike, hash, weight, stow, meshes, bedFor, valuesOf, NAMES, cabinets: () => me.cabinets, printers, search: (i, from) => remote.search(i, from), input: parts => ({ ...compose(parts, true), look: {} }),
    work: () => work(), allOn() { mine().work.off = []; keep(); work(); }, get writing() { return writing; }, set writing(v) { writing = v; } } };
}
