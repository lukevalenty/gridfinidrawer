// What a design is, apart from the page: reading one of any age, and writing one so that a later page can still show it as it was.
// Links (sharecode.js), My designs, files and the browser's own copy all go through read(). Runs in node too (tests/old_links.js).
//
// A design object: { v, defaults, auto, name, use, load, bed, chosen, join, shelf, params, paint }
//   v         1 or 2 (see V). Before versions: none. A change of this format gets a new number and a step in read(); old steps stay forever.
//   params    what the user set; everything else is at its default. So that a later change of a default does not change old designs:
//   defaults  which table of ShareCode.DEFAULTS was in use (visible settings and colors), and
//   auto      what the page had chosen by itself then (ShareCode.AUTO).
//   An older table can also mean an older DESIGN, whose parts do not fit today's (sharecode.js: DESIGNS, madeWith). read() always gives a design of today; asMade() keeps what an older one is, for links and spare parts.
//   no        the cabinet's number in its project, while its print file is made (project.js: job). Never kept
//   sprung    true: the lock with a click only stands in for the lock spring, which does not fit now (rules.js). Not in links
// Fit and joint values are in neither: parts must fit today's parts, so an old design takes today's value unless the user had set one.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, get = (f, n) => node ? require(f) : root[n];
const Labels = get('./labels.js', 'Labels'), Fit = get('./fit.js', 'Fit'), Paint = get('./paint.js', 'Paint'), Filaments = get('./filaments.js', 'Filaments'), ShareCode = get('./sharecode.js', 'ShareCode'), Bottoms = get('./bottoms.js', 'Bottoms'), Drawers = get('./drawers.js', 'Drawers'), Things = get('./things.js', 'Things');
const V = 2;      // 2: has thin or slim drawers, or choices for single drawers; every other design is still written as 1, so that an older copy of the page opens it
// Things that were once offered, and what stands in for them today. Add to this when something goes; never remove from it.
// Without a rule here a setting that is gone is left out, and an option that is gone goes back to the default.
const GONE = {
  settings: { simple_release: () => null },      // old name: v => [new name, new value], or null: nothing is said. (Every simple drawer is let out by squeezing now)
  options: { handle_style: { d_pull: 'original', bar: 'original', knob: 'original', finger_recess: 'original', edge_lip: 'original', slot: 'original', label_lip: 'original', side_grips: 'original' }, simple_drawer_build: { parts: 'body_front' }, back_code: { none: 'link' } },      // setting: { old option: today's }
  printers: {},                          // old key: today's key
  filaments: {},                         // product code: { hex, family }; the nearest color of that family's first type is used
};
const EACH = { drawer_slides_each: 'drawer_slides', drawer_bottoms: 'drawer_bottom', handle_style_each: 'handle_style' };      // lists with a choice for single drawers, and the setting that has the same choices for all
const SKIP_SECTIONS = ['Snap test coupons'], SKIP_PARAMS = ['part', 'print_layout', 'export_drawer', 'back_code_ink'];      // never part of a design
// The joints are the same for everybody since 31 December 2026: nothing about them is a setting. Links from before may name such values; they are left out without a word
const JOINT = /^(joint_(style|fit|hold|dots)$|ordered_parts$|mixed_cabinet$|firm_corners$|foolproof$|socket_|(xa|xc|xd|xj|xk|xt|xw|kc|kp|gb|sd|sb|vl|po|sf)_|pk$)/, ofJoints = n => JOINT.test(n);
// The words on the labels, by how many filaments the printer holds at once (fit.js: holds). A saved design says what they were, and keeps it; one that does not say it is from before, and a link says it only where
// it is not the usual: they are in color then. With another printer they are chosen anew, like the names of the parts. Engraved ones that somebody chose stay a choice also where they would be engraved by themselves
const WORDS = 'label_style';
const PRINTERS = ['feet_style', 'foot_shape', 'joint_marks', 'lock_marks', 'lever_marks'];                                  // automatic values that belong to the printer
// Links and saved designs from before DEFAULTS[6]: the feet their printer started with. (Now: Fit.auto.)
const OLD_FEET = bed => bed === 'h3c' ? { feet_style: 'printed', foot_shape: 'L' } : { feet_style: 'push_in', foot_shape: 'round' };
// Designs from before DEFAULTS[15]: their thin drawers without sliders had no stop unless they say so, also in the tables that do not name it yet (3 and 4). A design without such a drawer
// follows today's: it made no difference there, and the first one that is added to it stops like any new one
const OLD_STOP = 15, slidOut = get => Drawers.list(get).some(d => d.type === 'thin' && !d.low && d.slides === 'simple');
// Designs from before DEFAULTS[16]: where nothing is said about the handle it was the standard one, on carry cases the fold-out one if it fitted all drawers. New drawers in such a design follow it
const OLD_PULL = 16, oldPull = (st, get) => st.use === 'carry' && get('grid_width') >= 3 && Math.min(get('bin_units'), ...Drawers.list(get).filter(d => d.type === 'bins').map(d => d.u)) >= 5 ? 'flip_pull' : 'original';
// Designs from before DEFAULTS[18]: the lock they have is the one with a click unless they say so. Without a lock they follow today's: the first one they get is the one with the lock spring
const OLD_LOCK = 18;
// Designs from before DEFAULTS[20]: where nothing is said about the edges they were straight, on carry cases round
const OLD_EDGES = 20;
// Designs from before DEFAULTS[19]: on these printers the feet started with the softest TPU, which needs another hotend. Where nothing is said about their color they keep it (TPU 85A and 75A, in black)
const OLD_TPU = 19, OLD_RUBBER = { h2d: '51107', h2dp: '51107', p3c: '56100' };
const obj = v => v && typeof v === 'object' ? v : {}, own = (t, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plainText = t => String(t).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, 60).replace(/[\ud800-\udbff]$/, '');      // (never half a character)
// A link has no pictures in it, and of a theme only the few letters that stand for it (theming.js: pack), as if they were a setting. Everything is drawn again from them
const Theming = () => get('./theming.js', 'Theming');
function light(o, back) { if (!o.paint || !(o.paint.art || o.paint.theme)) return o; const { art, theme, ...paint } = o.paint, s = theme && Theming() ? Theming().pack(theme, { share: true, back: back === true }) : ''; return { ...o, paint, params: s ? { ...o.params, theme: s } : o.params }; }
// what the label font can print
const printable = t => String(t === null || t === undefined ? '' : t).normalize('NFC').replace(/[^\u0020-\u007e\u00a1-\u024f\u0370-\u03ff\u0400-\u04ff\u2010-\u2026\u20ac]/g, '').replace(/ {2,}/g, ' ').slice(0, 60);

// defs: the settings of the model (customizer.js: parse().params)
function Design(defs) {
  const def = new Map(defs.map(p => [p.name, p])), rawDefault = n => def.has(n) ? def.get(n).value : undefined;
  const belongs = n => def.has(n) && !SKIP_PARAMS.includes(n) && !ofJoints(n) && !SKIP_SECTIONS.includes(def.get(n).section);
  const isAuto = p => typeof p.value === 'number' && Labels.of(p).opts.auto !== undefined;      // 0 means: worked out by the model
  // A value the model can take, or undefined when it makes no sense (an emptied box, text for a number, a choice that does not exist).
  // old: a value from an older design, which may be outside what the page offers today (Labels: was)
  function sane(p, v, units = rawDefault('bin_units'), old = false) {
    const o = Labels.of(p).opts, was = old && o.was, rg = was || Labels.range(p), least = was ? was[0] : o.least;
    if (o.fixed) return undefined;
    if (p.options) return p.options.some(x => x.value === v) ? v : undefined;
    if (typeof p.value === 'boolean') return typeof v === 'boolean' ? v : undefined;
    if (typeof p.value === 'string') return typeof v === 'string' && v.length <= 100 ? v : undefined;
    if (typeof p.value === 'number') {
      if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
      if (isAuto(p) && v <= 0) return 0;
      if (least && v < least) v = least;
      if (rg) v = Math.min(rg[1], Math.max(rg[0], v)); else { const far = 10 * Math.max(1, Math.abs(p.value)); v = Math.min(far, Math.max(-far, v)); }
      return ['grid_width', 'grid_depth', 'num_drawers', 'bin_units', 'own_drawer_width', 'own_drawer_depth'].includes(p.name) ? Math.round(v) : v;
    }
    if (!Array.isArray(v)) return undefined;
    if (p.name === 'drawer_covers') { const l = v.slice(0, Drawers.MOST).map(x => x === 'sliding' ? x : ''); while (l.length && !l[l.length - 1]) l.pop(); return l; }
    if (EACH[p.name]) { const opts = def.get(EACH[p.name]).options.map(x => x.value), gone = obj(GONE.options[EACH[p.name]]), l = v.slice(0, Drawers.MOST).map(x => opts.includes(x) ? x : own(gone, x) ? gone[x] : ''); while (l.length && !l[l.length - 1]) l.pop(); return l; }
    if (p.name === 'divider_layouts') return v.slice(0, Drawers.MOST).map(x => Bottoms.clean(x, 8 * 42, 8 * 42) || []);      // (the page cleans it again for the drawer's own size)
    if (p.name === 'drawer_things') return Things.cleanAll(v, Drawers.MOST);      // (rules.js: they find places in the drawer's own size)
    if (p.name === 'own_drawer_things') return Things.cleanAll([v], 1)[0] || [];
    if (p.name === 'label_texts') return v.slice(0, Drawers.MOST).map(x => printable(typeof x === 'string' || typeof x === 'number' ? x : ''));
    if (p.name === 'drawer_bin_units') return v.slice(0, Drawers.MOST).map(x => typeof x === 'number' && Number.isFinite(x) ? Math.min(20, Math.max(4, Math.round(x))) : Drawers.WORDS.includes(x) ? x : units);
    return v.length === p.value.length && v.every(x => typeof x === 'number' && Math.abs(x) < 1000) ? v : undefined;
  }
  // the value of any setting in a state; under: the value it would have if the user had not set it
  function look(st, under) {
    const raw = n => n in st.params ? st.params[n] : rawDefault(n), a = Fit.auto(st, raw);
    return n => !under && n in st.params ? st.params[n] : n in a ? a[n] : rawDefault(n);
  }
  // What is the same as the automatic value is no choice: it goes. But not when something else would change with it: who chose engraved names has plain levers too, and keeps them where names in color would not
  // fit anyway (fit.js: auto). names: only these settings
  function unchosen(st, names = Object.keys(st.params)) {
    const P = st.params, under = look(st, true), all = () => { const g = look(st); return ShareCode.AUTO.map(g); }, was = all();
    for (const k of names) if (k in P && same(P[k], under(k)) && !(k === WORDS && P[k] !== rawDefault(k))) { const v = P[k]; delete P[k]; if (!same(all(), was)) P[k] = v; }
  }
  // A design of any age as a state of today, with st.told: what had to be changed, in sentences. Only settings, choices, printers and
  // filaments that exist get through, whatever is in it. Throws Error('newer') for one from a later version of the page: never half open it.
  // bed: open it for this printer instead of its own.
  function read(o, bed) {
    o = obj(o);
    if (o.v !== undefined && !(o.v <= V)) throw new Error('newer');
    if (o.defaults !== undefined && !own(ShareCode.DEFAULTS, String(o.defaults))) throw new Error('newer');
    const told = [], swap = (t, k) => own(t, k) ? t[k] : k, made = swap(GONE.printers, o.bed), st = { params: {}, paint: null, preset: typeof o.preset === 'string' ? o.preset : null, use: '',
      load: own(Fit.LOADS, o.load) ? o.load : 'medium', bed: Fit.know(bed) ? bed : Fit.know(made) ? made : 'h3c', join: o.join === true,
      name: typeof o.name === 'string' ? plainText(o.name) : '', shelf: Number(o.shelf) > 0 ? Math.min(9999, Number(o.shelf)) : 0, chosen: true, sprung: o.sprung === true || undefined };
    st.chosen = Fit.know(bed) || (Fit.know(made) && (o.chosen === undefined || !!o.chosen));      // (designs from before this question existed)
    if (o.chosen !== false && made && !Fit.know(made)) told.push('Its printer is no longer in the list. Choose yours.');
    // ---- before version 1: colors by the old color of a group, lock symbols with a setting of their own, no Use
    let paint = o.paint, params = { ...obj(o.params) }; if (typeof params.theme === 'string' && Theming()) { const t = Theming().unpack(params.theme); if (t) paint = { ...obj(paint), theme: t }; } delete params.theme;
    if (o.v === undefined) {
      if (!paint) { paint = Paint.migrate(obj(o.colours)); if (params.lock_marks !== 'none') delete params.lock_marks; }
      if (!own(Fit.USES, o.use) && params.carry_handle) st.use = 'carry';      // a cabinet with the carry handle was the Portable preset
    }
    // ---- settings
    let lost = 0;
    for (let [k, v] of Object.entries(params)) {
      if (ofJoints(k)) continue;
      if (own(GONE.settings, k)) { const to = GONE.settings[k](v); if (!to) continue; [k, v] = to; }
      const p = belongs(k) && def.get(k);
      if (!p) { lost++; continue; }
      if (p.options && !p.options.some(x => x.value === v)) {
        const now = obj(GONE.options[k]), to = own(now, String(v)) ? now[v] : undefined, l = Labels.of(p);
        told.push(`${l.label}: the old choice is gone, so ${to === undefined ? 'the usual one' : `“${(l.opts.o || {})[to] || to}”`} is used.`);
        v = to;
      }
      const ok = sane(p, v, undefined, true);
      if (ok === undefined) continue;
      if (typeof ok === 'number' && ok !== v) told.push(`${Labels.of(p).label}: ${ok} instead of ${v}.`);
      st.params[k] = ok;
    }
    if (lost) told.push(`${lost === 1 ? 'One setting' : lost + ' settings'} of this design no longer exist${lost === 1 ? 's' : ''} and ${lost === 1 ? 'was' : 'were'} left out.`);
    if (!st.use) st.use = own(Fit.USES, o.use) ? o.use : 'workshop';
    // ---- filaments that are gone
    st.paint = Paint.clean(paint, st.bed, GONE.filaments);
    // ---- what was at its default then and has another default today
    const then = ShareCode.DEFAULTS[o.defaults || 0];
    for (const [k, v] of Object.entries(then.settings)) if (!(k in st.params) && belongs(k) && !same(v, rawDefault(k))) { const ok = sane(def.get(k), v); if (ok !== undefined) st.params[k] = ok; }
    if ((o.defaults || 0) < OLD_STOP && !own(params, 'one_layer_stop') && belongs('one_layer_stop')) { if (slidOut(look(st))) st.params.one_layer_stop = false; else delete st.params.one_layer_stop; }
    for (const [g, c] of Object.entries(then.body)) { const G = Paint.group(g); if (G && !st.paint.body[g] && G.body !== c && !(G.like && st.paint.body[G.like])) st.paint.body[g] = c; }
    if (!st.paint.text.all && Paint.TEXT !== then.text) st.paint.text.all = then.text;
    if ((o.defaults || 0) < OLD_TPU && own(OLD_RUBBER, st.bed) && !st.paint.body.feet) st.paint.body.feet = OLD_RUBBER[st.bed];
    // choices the page did not make then: the cabinet was built without them
    for (const k of ShareCode.AUTO.slice(then.auto)) if (!(k in st.params) && !(k in obj(o.auto)) && belongs(k) && !same(rawDefault(k), look(st, true)(k))) st.params[k] = rawDefault(k);
    // the feet stay as they were, also for a printer other than the one it was made for
    if ((o.defaults || 0) < 6) for (const [k, v] of Object.entries(OLD_FEET(st.bed))) if (!(k in st.params) && (st.bed !== made || !own(obj(o.auto), k))) st.params[k] = v;
    for (let [k, v] of Object.entries(obj(o.auto))) {
      if (own(GONE.settings, k)) { const to = GONE.settings[k](v); if (!to) continue; [k, v] = to; }
      const opts = belongs(k) && def.get(k).options; if (opts && !opts.some(x => x.value === v) && own(obj(GONE.options[k]), String(v))) v = GONE.options[k][v];
      if (!ShareCode.AUTO.includes(k) || k in st.params || !belongs(k) || (PRINTERS.includes(k) && st.bed !== made)) continue;
      const ok = sane(def.get(k), v, undefined, true); if (ok !== undefined && !same(ok, look(st, true)(k))) st.params[k] = ok;
    }
    if ((o.defaults || 0) < OLD_EDGES && !own(st.params, 'safe_edges') && !own(obj(o.auto), 'safe_edges') && belongs('safe_edges')) st.params.safe_edges = st.use === 'carry';
    if ((o.defaults || 0) < OLD_PULL && !own(st.params, 'handle_style') && !own(obj(o.auto), 'handle_style')) st.params.handle_style = oldPull(st, look(st));
    if ((o.defaults || 0) < OLD_PULL && !own(st.params, 'simple_drawer_build') && belongs('simple_drawer_build')) st.params.simple_drawer_build = 'body_front';      // (the oldest tables do not name it)
    if ((o.defaults || 0) < OLD_LOCK && !own(params, 'lock_type') && belongs('lock_type')) { delete st.params.lock_type; if (look(st)('drawer_lock') !== 'none') st.params.lock_type = 'click'; }
    if (!own(st.params, WORDS) && (own(o, 'auto') || o.v === undefined) && (st.bed === made || !Fit.know(made))) { const was = sane(def.get(WORDS), obj(o.auto)[WORDS] || rawDefault(WORDS), undefined, true); if (was !== undefined && was !== look(st)(WORDS)) st.params[WORDS] = was; }
    if (!own(obj(o.auto), 'lever_marks') && !own(st.params, 'lever_marks')) st.params.lever_marks = 'follow';      // (automatic only since the evening of 24 December)
    unchosen(st);
    // simple drawers in one piece had the standard handle low on the front once
    if ((o.defaults || 0) < OLD_PULL && look(st)('simple_drawer_build') === 'one_piece' && Drawers.list(look(st)).some(d => d.apart === 'pull')) told.push('The simple drawers get a separate front now: the standard handle needs one.');
    st.told = told; if (o.no > 0) st.no = o.no;
    return st;
  }
  // a state as a design object that a later page can read
  function write(st) {
    const under = look(st, true), { told, no, ...s } = st;
    const more = Object.entries(s.params).some(([k, v]) => own(EACH, k) || k === 'divider_layouts' || (k === 'drawer_bin_units' && v.some(x => typeof x !== 'number')));
    return JSON.parse(JSON.stringify({ v: more ? V : 1, defaults: ShareCode.DEFAULTS.length - 1, auto: Object.fromEntries([...ShareCode.AUTO, WORDS].map(k => [k, under(k)])), ...s }));
  }
  // a link has no place for the words' own choice: where they are not in color it goes with the settings
  function said(o, params) { const was = obj(o.auto)[WORDS]; if (was && was !== rawDefault(WORDS) && !own(params, WORDS)) params[WORDS] = was; if (was) { o.auto = { ...o.auto }; delete o.auto[WORDS]; } }
  // the same without what only changes the picture, for a link
  function forLink(st, who, back) {
    const o = write(st), params = {};
    for (const [k, v] of Object.entries(o.params)) if (Labels.of(def.get(k)).group !== 'view') params[k] = v;
    said(o, params); delete o.sprung; return light({ ...o, who: who || '', bed: o.chosen ? o.bed : null, params }, back);
  }
  // an older design for a link, as it was made: it still says which one it is. no: the cabinet's number, which the code on its back has
  // back: for the code on its back, which tells less of a theme than a link (theming.js: leaves)
  function asMade(o, who, no, back) {
    const params = {}; for (const [k, v] of Object.entries(obj(o.params))) if (!def.has(k) || Labels.of(def.get(k)).group !== 'view') params[k] = v; if (no > 1) params.cabinet_number = no; else if (no) delete params.cabinet_number; const q = { auto: o.auto }; said(q, params);
    return JSON.parse(JSON.stringify(light({ v: o.v || 1, defaults: o.defaults || 0, auto: obj(q.auto), use: o.use, load: o.load, join: !!o.join, name: o.name || '', who: who || '', bed: o.chosen === false ? null : o.bed || null, params, paint: obj(o.paint) }, back)));
  }
  return { sane, look, unchosen, read, write, forLink, asMade, isAuto, rawDefault };
}
Object.assign(Design, { V, EACH, GONE, ofJoints, SKIP_SECTIONS, SKIP_PARAMS, plainText, printable });
if (node) module.exports = Design; else root.Design = Design;
})(typeof self !== 'undefined' ? self : this);
