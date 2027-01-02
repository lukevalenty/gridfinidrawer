// Colors: a paint box with every color of the project once. Pick one up, then click what should have it, in the picture. What a color is on is said only while it is looked at or in the hand: the box is no list of settings.
// Under it, on its own, the parts by name: with a color in the hand a click paints them, without one it asks which color.
// Ready ideas are tried on the person's own cabinet first. The full table with every single part (colors.js) is folded away at the end.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, S = Project.S;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, f) => { const b = make('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
const F = c => Filaments.get(c), dot = c => Colors.dot(F(c)), cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1], copy = o => JSON.parse(JSON.stringify(o)), J = JSON.stringify;
const soft = c => F(c).family === 'TPU', called = c => F(c).name + (soft(c) ? ', soft' : ''), small = matchMedia('(max-width:700px),(max-height:520px)'), tall = matchMedia('(orientation:portrait)');
const canvas = $('stage').querySelector('canvas'), html = document.documentElement;

// ---------------------------------------------------------------- what there is to color: the pieces that get printed (plater.js), so the hidden ones too. An atom: [piece, 'body' | 'text' | 'use']
const cabs = () => Project.now ? [...Project.now.cols.flat(), ...Project.now.own] : [], many = () => cabs().length > 1, active = () => Project.now.active, where = id => many() ? ` in ${Project.call(id)}` : '';
const known = new Map();
function info(id) {
  const now = id === active(), f = now ? { st: G.state, get: G.value } : Project.facts(id), key = J([f.st.params, f.st.bed, f.st.join, f.st.preset]); let k = known.get(id);
  if (!k || k.key !== key) {
    const get = f.get, p = Object.fromEntries(G.params.map(x => [x.name, get(x.name)])), L = p.only_bins ? [] : Drawers.list(get), set = new Map(), add = (k, what) => set.set(k + '|' + what, { k, what, g: Paint.piece(k).g });
    const said = k => p.label_style === 'raised' && String((p.label_texts || [])[k] ?? '').trim() !== '';
    for (const e of Plater.partsPlan(p, { joiningKeys: f.st.join && Fit.joins(get), bed: f.st.bed, paint: { body: {}, text: {}, use: {}, piece: {} } })) for (const [part, piece] of [[e.part, e.piece], ...(e.subs || []).map(s => [s.part, e.piece])]) {
      const o = Paint.ofPart(part, piece), q = Paint.piece(o.k), base = q.of || o.k, ds = e.drawers || e.ks;
      if (Paint.EACH.includes(base) && base !== 'labels' && base !== 'handles' && ds) for (const d of ds) add(Paint.each(base, d), o.what);
      else if (base === 'handles') L.forEach((d, n) => { if (/apart|case/.test(Drawers.grip(d))) add(Paint.each('handles', n), o.what); });
      else if (q.g === 'label' && /^labels/.test(e.part)) L.forEach((_, d) => { if (o.what === 'body' || said(d)) add(Paint.label(d), o.what); }); else add(o.k, o.what);
    }
    L.forEach((d, n) => { if (Drawers.grip(d) === 'front') add(Paint.each('pull', n), 'body'); });      // (printed on the front, with a color of its own if one likes)
    L.forEach((d, n) => { const w = Drawers.whole(d); if (w) for (const k of Paint.partsOf(n, w === 'body', Drawers.held(get, d))) add(k, 'body'); });      // (the same for the parts of a drawer in one piece)
    known.set(id, k = { key, L, atoms: [...set.values()] });
  }
  return { id, st: f.st, get: f.get, bed: f.st.bed, L: k.L, atoms: k.atoms, paint: f.st.paint };
}
const keyOf = a => a.k + '|' + a.what, isFront = a => Paint.piece(a.k).of === 'drawer_face', has = (paint, a, bed) => Paint.filament(paint, a.k, a.what, bed), called1 = (I, k) => I.L[k] && I.get('label_holder') && I.get('label_style') !== 'blank' ? I.L[k].text : '', nameOf = (I, k) => { const t = called1(I, k); return t ? I.L.some((_, j) => j !== k && called1(I, j) === t) ? `${t} (drawer ${Drawers.no(k, I.L.length)})` : t : I.L.length > 1 ? `Drawer ${Drawers.no(k, I.L.length)}` : 'the drawer'; };
// the kinds of things: [key, in the list, at the beginning of a sentence, which atoms]
const body = g => a => a.g === g && /^body/.test(a.what), one = (...l) => a => a.what === 'body' && l.includes(Paint.piece(a.k).of || a.k), inkOf = a => a.g === 'bins' && !/^body/.test(a.what) || a.what === 'words', grips = a => a.what === 'body' && (a.g === 'handles' || a.g === 'pull') || one('one_pull')(a);
const KINDS = [
  ['fronts', 'drawer fronts', 'All drawer fronts are', a => a.what === 'body' && isFront(a)], ['inside', 'drawer sides', 'The sides and bottoms of the drawers are', a => body('drawer')(a) && !isFront(a) || a.g === 'one' && !grips(a)], ['handles', 'drawer handles', 'All drawer handles are', grips],
  ['cabinet', 'cabinet', 'The cabinet is', body('cabinet')], ['slider', 'sliders', 'The sliders are', body('slider')], ['levers', 'levers', 'The levers are', a => a.what === 'use' && (a.g === 'slider' || a.g === 'drawer')],
  ['label', 'labels', 'All labels are', body('label')], ['words', 'words on labels', 'The words on all labels are', a => a.g === 'label' && a.what === 'text'], ['carry_handle', 'carry handle', 'The carry handle is', body('carry_handle')], ['ch_dowel', 'handle pins', 'The handle pins are', body('ch_dowel')],
  ['lock_bar', 'lock bar', 'The lock bar is', body('lock_bar')], ['lock_portal', 'lock frame', 'The lock frame is', body('lock_portal')], ['locks', 'lock symbols', 'The lock symbols are', a => a.what === 'use' && (a.g === 'cabinet' || a.g === 'lock_bar')], ['feet', 'feet', 'The feet are', body('feet')],
  ['joining', 'joining keys', 'The joining keys are', body('joining')], ['bins', 'bins', 'All bins are', body('bins')], ['ink', 'words on bins', 'The words on all bins are', inkOf], ['names', 'part names', 'The part names are', a => a.what === 'text' && a.g !== 'label' && a.g !== 'bins'],
].map(([key, name, say, of]) => ({ key, name, say, of })), kind = k => KINDS.find(x => x.key === k);
// the same part of every drawer, however the drawer is made: what a tap on one of them offers next. (The body of a drawer whose front clicks on is its bottom, as long as the sides have a color of their own)
const SAME = [['sides', 'All drawer sides', 'All drawer sides are', one('drawer_side_left', 'drawer_side_right', 'one_sides')], ['backs', 'All drawer backs', 'All drawer backs are', one('drawer_back', 'one_back')], ['bottoms', 'All drawer bottoms', 'All drawer bottoms are', one('drawer_floor', 'one_bottom', 'drawer_body')], ['covers', 'All sliding covers', 'All sliding covers are', one('drawer_cover')]].map(([key, name, say, of]) => ({ key, name, say, of }));
const wholeOf = (I, n) => ({ key: 'whole', name: 'the whole drawer', say: sayOf({ what: 'body' }, `Drawer ${nameOf(I, n)}`), of: (a, J) => Paint.piece(a.k).n === n && ALL.of(a, J) }), isWhole = (I, n) => Drawers.whole(I.L[n] || {}) === 'one';
// (all drawers: also their handles, unless these have a color of their own)
const ownGrip = (I, a) => { const p = Paint.piece(a.k), P = I.paint, q = P.piece || {}; return !!((P.body || {})[p.g] || (q[p.of || p.k] || {}).body || (q[p.k] || {}).body); };
const ALL = { key: 'drawers', name: 'all drawers', say: 'All drawers are', of: (a, I) => kind('fronts').of(a) || kind('inside').of(a) || one('one_pull')(a) || a.g === 'handles' && a.what === 'body' && !ownGrip(I, a) };
const atomsOf = (I, K) => I.atoms.filter(a => K.of(a, I));
// what one part is called: 'Handle of Nuts'. A thin drawer is one piece with its handle: painting that alone would change the filament on many layers
const SIDE = { drawer_side_left: 'Left side', drawer_side_right: 'Right side', drawer_back: 'Back', drawer_floor: 'Bottom', drawer_body: 'Bottom', drawer_cover: 'Sliding cover', one_sides: 'Sides', one_back: 'Back', one_bottom: 'Bottom', one_pull: 'Handle', slider_left: 'Left slider', slider_right: 'Right slider' };
const CAB = { cabinet_top: 'Top', cabinet_side_left: 'Left side', cabinet_side_right: 'Right side', cabinet_bottom: 'Bottom', cabinet_back: 'Back' };
const up = (t, n) => { const x = nameOf(n[0], n[1]); return `${t} of ${x}`; };
function named(I, a) {
  const p = Paint.piece(a.k), base = p.of || a.k, n = p.n ?? 0, of = t => up(t, [I, n]), d = I.L[n] || {};
  if (a.what === 'use') return a.g === 'slider' ? of(base === 'slider_left' ? 'Left lever' : 'Right lever') : a.g === 'drawer' ? of('Levers') : 'Lock symbols';
  if (a.g === 'label') { const t = a.what === 'body' ? 'Label' : 'Word'; return called1(I, n) ? `${t} ${nameOf(I, n)}` : of(t); }
  if (a.g === 'bins') return inkOf(a) ? 'Words on bins' : 'Bins';
  const t = base === 'drawer_face' ? of('Front') + (d.type === 'thin' && !Drawers.held(I.get, d) ? ', with its handle' : '') : a.g === 'handles' || a.g === 'pull' ? of('Handle') : SIDE[base] ? of(SIDE[base]) : CAB[base] ? `${CAB[base]} of the cabinet` : cap(kind(a.g) && a.k !== 'floor_base' ? kind(a.g).name : p.name);
  return a.what === 'text' ? `Name on ${low(t)}` : t;
}
const low = t => /^Drawer |^the /.test(t) ? t.replace(/^Drawer (?!\d)/, 'drawer ') : t[0].toLowerCase() + t.slice(1), sayOf = (a, t) => a.what === 'text' && a.g !== 'label' ? `The ${low(t)} is` : /^Drawer /.test(t) ? `${t.replace(/^Drawer (?!\d)/, '')} is` : `The ${low(t)} ${/^(Sides|Levers|Lock symbols|Feet|Handle pins|Joining keys)/.test(t) ? 'are' : 'is'}`;
// the bins one by one: [drawer, number, the bin]
const binsOf = I => (I.get('only_bins') ? [I.get('own_drawer_things') || []] : I.L.map(d => d.bottom === 'gridfinity' ? d.things || [] : [])).flatMap((l, k) => l.map((q, i) => [k, i, q])), binAt = (I, k, i) => (binsOf(I).find(b => b[0] === k && b[1] === i) || [])[2];
// every color of a cabinet: [code, [words]]
function uses(I) {
  const m = new Map(), add = (c, t) => { if (!m.has(c)) m.set(c, []); if (t && !m.get(c).includes(t)) m.get(c).push(t); }, at = a => has(I.paint, a, I.bed);
  const front = new Map(); for (const a of atomsOf(I, kind('fronts'))) { const c = at(a); front.set(c, [...(front.get(c) || []), Paint.piece(a.k).n]); } const inner = [...new Set(atomsOf(I, kind('inside')).map(at))];
  const n = I.L.length, short = ks => ks.length > 3 ? `${ks.length} drawers` : list(ks.slice().sort((a, b) => b - a).map(k => nameOf(I, k)));
  for (const [c, ks] of front) add(c, ks.length < n ? short(ks) : n < 2 ? 'the drawer' : inner.length && !(inner.length === 1 && inner[0] === c) ? 'all drawer fronts' : 'all drawers'); const whole = front.size === 1 && inner.length === 1 && inner[0] === [...front.keys()][0]; if (!whole) for (const c of inner) { const l = atomsOf(I, kind('inside')).filter(a => at(a) === c); add(c, inner.length < 2 ? 'drawer sides' : l.length < 3 ? list(l.map(a => low(named(I, a)))) : 'some drawer sides'); }
  for (const K of KINDS.slice(2)) { const by = new Map(); for (const a of atomsOf(I, K)) { const c = at(a); if (a.g === 'pull' && c === at({ k: Paint.front(Paint.piece(a.k).n), what: 'body' })) continue; by.set(c, [...(by.get(c) || []), a]); }      /* (a handle in the color of its front is not worth a word) */  for (const [c, l] of by) add(c, by.size < 2 && !l.some(a => a.g === 'pull' && l.length < I.L.length) ? K.name : l.length > 2 || l[0].g === 'bins' || l[0].what === 'words' ? `some ${K.name}` : list(l.map(a => low(named(I, a))))); }
  return m;
}
// the same for all of the project: the ones of the cabinet one works on first
function all() {
  const own = uses(info(active())), out = [...own].map(([c, w]) => ({ c, words: w, here: true })); if (!many()) return out;
  for (const id of cabs()) if (id !== active()) for (const [c] of uses(info(id))) { let x = out.find(o => o.c === c); if (!x) out.push(x = { c, words: [], here: false, at: [] }); if (!x.here) x.at.push(Project.call(id)); } for (const x of out) if (!x.here) x.words = [`in ${list(x.at)}`]; return out;
}

// ---------------------------------------------------------------- new colors. want: atom -> color; everything else keeps the color it has now, also what took its color from a changed one
function solve(I, want) {
  const { atoms, bed } = I, P = { body: {}, text: {}, use: {}, piece: {}, ...copy(I.paint) }, at = a => has(P, a, bed), before = new Map(atoms.map(a => [keyOf(a), at(a)])), of = a => Paint.piece(a.k).of, under = a => ({ k: Paint.front(Paint.piece(a.k).n), what: 'body' });
  // (a handle that is printed on its front goes with it as long as it has no color of its own)
  const follows = a => a.g === 'pull' && a.what === 'body' && !want.has(keyOf(a)) && !ownGrip(I, a), goal = a => follows(a) ? goal(under(a)) : want.get(keyOf(a)) ?? before.get(keyOf(a)) ?? at(a), alike = l => l.length > 0 && new Set(l.map(goal)).size === 1;
  const wanted = l => l.some(a => want.has(keyOf(a)) && goal(a) !== before.get(keyOf(a))), forget = (k, what) => { k = Paint.keep(k); const q = P.piece[k]; if (q) { delete q[what]; if (!Object.keys(q).length) delete P.piece[k]; } }, pin = a => { if (at(a) !== goal(a)) { const k = Paint.keep(a.k); (P.piece[k] = P.piece[k] || {})[a.what] = goal(a); } };
  // (a color that is there anyway is not kept)
  const put = (box, k, v, l) => { delete P[box][k]; if (l.some(a => at(a) !== goal(a))) P[box][k] = v; };
  // the bodies of a group: the color most of them can take from the group, then what is there once in every drawer, then the single ones
  const settle = g => {
    const l = atoms.filter(a => a.what === 'body' && a.g === g.k), rest = g.k === 'drawer' ? l.filter(a => !isFront(a)) : l, now = Paint.groupFilament(P, g.k, 'body', bed), often = l => { const m = new Map(); for (const a of l) m.set(goal(a), (m.get(goal(a)) || 0) + 1); return m.size === 1 ? [...m.keys()][0] : m.has(now) || !m.size || wanted(l) ? now : [...m].sort((a, b) => b[1] - a[1])[0][0]; };
    const base = alike(l) ? goal(l[0]) : often(rest); for (const a of l) { forget(a.k, 'body'); if (of(a)) forget(of(a), 'body'); }
    if (g.k === 'pull') { if (alike(l) && l.length > 1) put('body', 'pull', goal(l[0]), l); else if (!l.some(a => goal(a) === (P.body.pull ?? ''))) delete P.body.pull; l.forEach(pin); return; }
    // (the parts of a drawer in one piece: what is the same on all of them, then what differs from its front. Bottoms one by one where a drawer has its own front: the name on that is not on a bottom, paint.js: ground)
    if (g.k === 'one') { for (const k of new Set(l.map(of))) { const x = l.filter(a => of(a) === k); if (x.length > 1 && alike(x) && x.some(a => at(a) !== goal(a)) && !(k === 'one_bottom' && atoms.some(a => /^body_/.test(a.k)))) P.piece[k] = { body: goal(x[0]) }; } l.forEach(pin); return; }
    delete P.body[g.k]; if (Paint.groupFilament(P, g.k, 'body', bed) !== base) P.body[g.k] = base;
    if (l.length > 1) for (const k of new Set(l.map(of).filter(Boolean))) { const x = l.filter(a => of(a) === k); if (x.length > 1 && x.length < l.length && alike(x) && goal(x[0]) !== base) P.piece[k] = { ...P.piece[k], body: goal(x[0]) }; }
    l.forEach(pin);
  };
  for (const g of Paint.GROUPS) { const l = atoms.filter(a => a.what === 'body' && a.g === g.k); if (wanted(l) || (g.like || g.k === 'pull' || g.k === 'one') && l.some(a => at(a) !== goal(a))) settle(g); }
  for (const what of ['text', 'use']) {
    const apart = g => what === 'text' && (g === 'label' || g === 'bins'), T = atoms.filter(a => a.what === what), one = (g, l) => { if (!wanted(l)) return; if (alike(l)) { for (const a of l) { forget(a.k, what); if (Paint.piece(a.k).of) forget(Paint.piece(a.k).of, what); } put(what, g, goal(l[0]), l); } l.forEach(pin); };
    const share = T.filter(a => !apart(a.g)); if (wanted(share) && alike(share)) { for (const a of share) { forget(a.k, what); delete P[what][a.g]; if (Paint.piece(a.k).of) forget(Paint.piece(a.k).of, what); } put(what, 'all', goal(share[0]), share); }
    for (const g of Paint.GROUPS) one(g.k, T.filter(a => a.g === g.k));
    // (what had its color only from the one for all: it keeps it. Text on something that has another color now may turn black or white)
    const still = a => at({ k: Paint.ground(P, a.k, what), what: 'body' }) === has(I.paint, { k: Paint.ground(I.paint, a.k, what), what: 'body' }, bed); for (const g of ['label', 'bins']) { const l = T.filter(a => a.g === g && still(a)); if (l.length && alike(l) && l.some(a => at(a) !== goal(a)) && !l.some(a => ((P.piece[a.k] || {})[what]))) P[what][g] = goal(l[0]); } for (const a of T) if (still(a) && !want.has(keyOf(a))) pin(a);
  }
  return { paint: P, lost: atoms.filter(a => want.has(keyOf(a)) && at(a) !== goal(a)) };
}
// single bins keep their own color, and that of their words, with the bin. f: { color, ink }: from the color it has ('': as all bins) to another one; only: [drawer, bin]
function tint(I, f, only) {
  let n = 0; const bins = (l, k) => (l || []).map((q, i) => {
    if (only && (only[0] !== k || only[1] !== i)) return q; let a = q[6]; for (const key in f) { const was = Things.find(a, key) || '', v = f[key](was); if (v !== was) { a = a.filter(x => x[0] !== key); if (v) a.push([key, v]); } }
    if (a === q[6]) return q; n++; const o = q.slice(); o[6] = a; return Things.bin(o); });
  if (I.get('only_bins')) { const l = bins(I.get('own_drawer_things'), 0); return n ? { own_drawer_things: l } : null; } const L = I.L.map((d, k) => ({ ...d, things: bins(d.things, k) })); return n ? Drawers.save(L, I.get) : null;
}
// One step for Undo, in one cabinet or in several. f(I) -> { paint, set }, set: other settings. false: nothing changed
const canon = p => J(['body', 'text', 'use', 'piece'].map(w => Object.entries((p || {})[w] || {}).map(([k, v]) => [k, typeof v === 'string' ? v : Object.entries(v).sort()]).sort((a, b) => a[0] < b[0] ? -1 : 1)));
function change(ids, f) {
  const N = ids.map(id => [id, info(id), f(info(id))]).filter(([, I, n]) => n && (n.set || canon(n.paint) !== canon(I.paint))); if (!N.length) return false; mine = true; for (const [, I, n] of N) n.paint = Skins.chosen(I.paint, n.paint, I.get, I.bed);
  try {
    if (N.length === 1 && N[0][0] === active()) { const n = N[0][2]; G.state.paint = n.paint; if (n.set) G.setMany(n.set); G.repaint(); if (!n.set) G.save(); }
    else Project.change(q => { for (const [id, , n] of N) { const i = Project.item(id, q); i.state = { ...(n.set ? S.withParams({ state: i.state }, n.set).state : i.state), paint: n.paint }; } });
  } finally { mine = false; } draw(); return true;
}
// one color for these atoms of these cabinets, and the words for it. pick(I) -> [atoms]; say: `All labels are`; fix: [[words, f] ...]; only: [drawer, bin, 'color' | 'ink']
const plain = a => a.g !== 'bins' && a.what !== 'words' ? a : { k: 'bins', what: inkOf(a) ? 'text' : 'body', g: 'bins' };
function give(ids, pick, c, say, fix = [], only) {
  let lost = 0, got = 0, stuck = false, was = { min: 0, grams: 0, changes: 0 }; const add = (a, b, s) => { for (const k in a) a[k] += s * b[k]; }, done = change(ids, I => {
    if (only) { const key = only[2], like = Paint.filament(I.paint, 'bins', key === 'ink' ? 'text' : 'body', I.bed); return { paint: copy(I.paint), set: tint(I, { [key]: () => key === 'color' && c === like ? '' : c }, only) }; }
    const l = pick(I).filter(a => soft(c) === (a.g === 'feet')); if (!l.length) return null; const w = new Map(l.map(a => [keyOf(plain(a)), c])), more = l.map(plain).filter(a => !I.atoms.some(b => keyOf(b) === keyOf(a))), n = solve(more.length ? { ...I, atoms: [...I.atoms, ...more.filter((a, i) => more.findIndex(b => keyOf(b) === keyOf(a)) === i)] } : I, w); lost += n.lost.length; got += l.length - n.lost.length; if (n.lost.some(a => a.g === 'pull')) stuck = true;
    const f = { ...(l.some(inkOf) ? { ink: () => '' } : {}), ...(l.some(a => a.g === 'bins' && !inkOf(a)) ? { color: () => '' } : {}) }, set = Object.keys(f).length ? tint(I, f) : null; if (n.lost.length && n.lost.length === l.length) return null; add(was, price(I), -1); add(was, price(I, n.paint), 1); return { paint: n.paint, ...(set ? { set } : {}) }; });
  const S = ids.length > 1 ? say === 'The cabinet is' ? 'All cabinets are' : say.replace(/ (is|are)$/, ' in all cabinets $1') : many() && !/^The cabinet is$/.test(say) ? say.replace(/ (is|are)$/, `${where(ids[0])} $1`) : many() ? `${Project.call(ids[0])} is` : say;
  if (done) UI.tell(`${S} ${F(c).name} now.${lost ? stuck ? ' A handle that is printed on its front takes the closest color of that material.' : ' Where it would not show, it is black or white.' : ''}${much(was, info(ids[0]).bed) ? ` One drawer in several colors: ${cost(was, info(ids[0]).bed)}.` : ''}`, true, ...fix); else if (lost && !got) UI.tell(`${F(c).name} would not show there.`); else UI.tell(`${S} ${F(c).name} already.`, false, ...fix);
}
// What several colors in one-piece drawers take on this printer, more than one color each (timemodel.js: tinted). Said where it is much; '' where it is not
function price(I, paint = I.paint) {
  const sum = { min: 0, grams: 0, changes: 0 }; for (const t of Paint.tones(paint, I.L, I.get, I.bed)) {
    const q = Drawers.tiers(I.get, I.L[t.n]), body = Drawers.whole(I.L[t.n]) === 'body', at = k => /bottom/.test(k) ? [0, q.bottom] : /pull/.test(k) ? [0, q.handle] : [q.wall, q.all], x = TimeModel.tinted(I.bed, { all: q.all, main: body ? q.bottom : q.all, subs: t.parts.map(p => at(p[0])), body: t.main, colors: t.parts.map(p => p[1]) }); for (const k in sum) sum[k] += x[k]; } return sum;
}
const byHand = bed => (Printers.get(bed) || {}).way === 'hand', cost = (x, bed) => byHand(bed) ? `about ${Math.round(x.changes / 5) * 5 || 5} filament changes by hand` : `${Plater.hours(x.min)}${x.grams >= 10 ? ` and ${Math.round(x.grams / 10) * 10} g` : ''} more`, much = (x, bed) => byHand(bed) ? x.changes > 0 : x.min >= 20;
const everywhere = (pick, c, say) => many() ? [['In all cabinets', () => give(cabs(), pick, c, say)]] : [];
function giveKind(K, c, id = active(), more = []) { const pick = I => atomsOf(I, K); give([id], pick, c, K.say, [...more, ...everywhere(pick, c, K.say)]); }

// ---------------------------------------------------------------- a tap in the picture. true: it was for the colors
let on = false, brush = '', extra = [], asked = null, trying = null, only = false, seq = [], mine = false, quiet = false;
function tap(e) { const y = tap1(e); if (y) { if (e.pointerType === 'mouse' && brush && !trying) { bare(true); wear(Stage.hit(e.clientX, e.clientY), e.clientX, e.clientY); } else bare(); } return y; }
function tap1(e) {
  if (!on) return false; bare(); if (trying) return true; const h = Stage.hit(e.clientX, e.clientY), o = h && h.tag && Paint.ofHex(h.tag); if (h && h.g) return false; if (!brush) { look(h, o); return true; } if (!o) return true;
  const finger = e.pointerType !== 'mouse', I = info(h.id), g = Paint.piece(o.k).g, c = brush;
  if (soft(c) !== (g === 'feet')) { if (g === 'feet') UI.tell('The feet are soft. They need a soft color.', false, ['Choose one', () => recolor(has(I.paint, { k: 'feet', what: 'body' }, I.bed))]); else UI.tell(`${called(c)}, is only for the feet.`); return true; }
  const w = meant(h, finger); if (w) put1(w, c); return true;
}
// one part gets the color; the message offers the same for one step more: all handles, the whole cabinet
function put1(w, c) {
  const id = w.I.id, more = w.wide.map(([t, K]) => [t, () => giveKind(K, c, id, SAME.includes(K) ? [['Everything inside', () => giveKind(kind('inside'), c, id, [['The fronts too', () => giveKind(ALL, c, id)]])]] : [])]);
  // (letters are thin for a finger: it gets the label, and can still say that it meant the word)
  const word = w.word && [['Only the word', () => { G.undo(); give([id], () => [w.word], c, sayOf(w.word, named(w.I, w.word)), I2(id, 'words').length > 1 ? [['All words', () => giveKind(kind('words'), c, id)]] : []); }]];
  if (w.K) giveKind(w.K, c, id, more); else give([id], w.bin ? I => atomsOf(I, kind(w.bin[2] === 'ink' ? 'ink' : 'bins')).slice(0, 1) : I => { const S = new Set(w.l.map(keyOf)); return I.atoms.filter(a => S.has(keyOf(a))); }, c, w.say, [...more, ...(word || [])], w.bin);
}
const I2 = (id, k) => atomsOf(info(id), kind(k));
// one part, by its atom: { I, name, say, l: [atoms], wide: [[words, kind] ...], K: it is all of a kind, bin }
function single(I, a) {
  const name = named(I, a), more = (t, K) => atomsOf(I, K).length > 1 ? [[t, K]] : [], k = K => ({ I, name: cap(K.name), K, l: atomsOf(I, K), wide: [] });
  if (a.what === 'use' && (a.g === 'cabinet' || a.g === 'lock_bar')) return k(kind('locks')); if (inkOf(a)) return k(kind('ink')); if (a.g === 'bins') return k(kind('bins'));
  const wide = a.what === 'use' ? more('All levers', kind('levers')) : a.g === 'label' ? a.what === 'body' ? more('All labels', kind('label')) : more('All words', kind('words')) : a.what === 'text' ? more('All part names', kind('names')) : isFront(a) ? [...(I.L.length > 1 && isWhole(I, Paint.piece(a.k).n) ? more('The whole drawer', wholeOf(I, Paint.piece(a.k).n)) : []), ...more(I.L.length > 1 ? 'All drawers' : 'The whole drawer', I.L.length > 1 ? ALL : { ...ALL, say: 'The drawer is' })] : SAME.some(K => K.of(a)) ? SAME.filter(K => K.of(a)).flatMap(K => more(K.name, K)) : grips(a) ? more('All handles', kind('handles')) : a.g === 'slider' ? more('All sliders', kind('slider')) : a.g === 'cabinet' ? more('The whole cabinet', kind('cabinet')) : [];
  return { I, name, say: sayOf(a, name), l: [a], wide };
}
function oneBin(I, k, i, key) { const q = binAt(I, k, i), K = kind(key === 'ink' ? 'ink' : 'bins'), t = q ? Things.title(q) : ''; return { I, name: key === 'ink' ? `Words on ${t || 'this bin'}` : t || 'This bin', say: key === 'ink' ? `The words on ${t || 'this bin'} are` : `${t || 'This bin'} is`, l: atomsOf(I, K).slice(0, 1), bin: [k, i, key], wide: binsOf(I).length > 1 ? [[key === 'ink' ? 'Words on all bins' : 'All bins', K]] : [] }; }
// what a tap here would paint, and what that is called. null: nothing. no: this color does not go there
function meant(h, finger) {
  const o = h && h.tag && Paint.ofHex(h.tag); if (!o) return null; const I = info(h.id), g = Paint.piece(o.k).g; if (soft(brush) !== (g === 'feet')) return { no: true, name: g === 'feet' ? 'The feet need a soft color' : 'This soft color is only for the feet' };
  // (letters are too thin for a finger: it means what they are on)
  const thin = finger && o.what.startsWith('text'), what = thin ? 'body' : o.what; if (g === 'bins' && h.i !== undefined) return oneBin(I, h.k || 0, h.i, /^body/.test(what) ? 'color' : 'ink');
  const a = I.atoms.find(a => a.k === o.k && a.what === what) || { k: o.k, what, g }, w = single(I, a); if (thin && g === 'label') w.word = I.atoms.find(a => a.k === o.k && a.what === 'text'); return w;
}
// before the click: the part under the mouse wears the color already, with a line round it and its name beside it. Only the picture; the paint is worked out as the click does it, so words that would not show turn black or white here too
const tagged = make('div'), tagOf = m => Paint.ofHex(m.userData.hex || m.userData.tag); tagged.id = 'palname'; tagged.hidden = true; let worn = [], worn1 = '', flash = 0;
function bare(keep) { if (!worn1) return; worn1 = ''; if (!keep) for (const [m, c] of worn) m.color.copy(c); worn = []; tagged.hidden = true; Stage.choose(null); }
function wear(h, x, y) {
  const w = brush && !trying ? meant(h, false) : null; if (!w) { bare(); return; } const key = J([h.id, w.name, w.bin, brush, G.stamp]);
  if (key !== worn1) {
    bare(); clearTimeout(flash); worn1 = key; let name = w.name, see = null; if (!w.no) {
      const { I, bin } = w, set = new Set(w.l.map(keyOf)), inks = bin ? bin[2] === 'ink' : w.l.some(inkOf), n = bin ? { paint: I.paint, lost: [] } : solve(I, new Map(w.l.map(a => [keyOf(plain(a)), brush]))), M = h.id === active() ? G.view.meshes : (Stage.others(h.id) || { children: [] }).children, seen = new Set(), bodies = new Set(w.l.filter(a => a.what === 'body').map(a => a.k));
      const mine1 = m => { const [u, d, , b] = m.userData.id.split(' '); return u === 'bin' && Number(d) === bin[0] && Number(b) === bin[1]; }, here = m => { const o = tagOf(m); if (!o) return false; if (inks) { return (/^text/.test(o.what) && o.k === 'bins' || o.what === 'words') && (!bin || mine1(m)); } return bin ? mine1(m) : set.has(keyOf(o)) || bodies.has(o.k); };
      if (w.l.length && n.lost.length === w.l.length) name = `${called(brush)} would not show here`; else { for (const m of M) { const o = tagOf(m), t = m.material; if (!o || seen.has(t)) continue; if (bin && !here(m) || bin && h.id !== active()) continue; const c = bin && !inks && /^text/.test(o.what) ? Paint.filament(I.paint, 'bins', `text<${o.what.startsWith('text<') ? o.what.split('<')[1] : o.what.slice(5)}<${brush}`, I.bed) : bin || inks ? here(m) ? brush : '' : Paint.filament(n.paint, o.k, o.what, I.bed); if (!c || c === has(I.paint, o, I.bed)) continue; seen.add(t); worn.push([t, t.color.clone()]); t.color.set(F(c).hex).convertSRGBToLinear(); } see = (m, id) => id === h.id && here(m) ? 1 : 0; }
    }
    tagged.replaceChildren(dot(brush), make('span', '', name)); tagged.classList.toggle('no', !see); tagged.hidden = false; Stage.choose(see); G.draw();
  }
  const R = $('stage').getBoundingClientRect(), a = tagged.offsetWidth, X = x - R.left, Y = y - R.top; tagged.style.transform = `translate(${Math.max(6, X + 30 + a > R.width - 6 ? X - a - 12 : X + 30)}px,${Math.max(6, Math.min(R.height - 40, Y + 18))}px)`;
}
canvas.addEventListener('pointerleave', () => { if (on) bare(); }); canvas.addEventListener('pointerdown', () => { if (on) bare(); });
// a finger does not hover: for a moment there is a line round the parts one can tap
function show() { bare(); clearTimeout(flash); const s = soft(brush); Stage.choose(m => { const o = tagOf(m); if (!o) return 0; const p = Paint.piece(o.k); if (s) return p.g === 'feet' ? 1 : 0; return p.of === 'drawer_face' ? 1 + p.n % 2 : ['carry_handle', 'handles', 'pull'].includes(p.g) || p.of === 'one_pull' ? 1 : 0; }); flash = setTimeout(() => { flash = 0; if (!worn1) Stage.choose(null); }, 1500); }
// the mouse is on a color of the box, or on a part in the list: what that is lights up in the picture
function lights(f) { if (worn1) return; clearTimeout(flash); Stage.choose(f); }
const wearing = c => (m, id) => { const o = tagOf(m), f = o && (id === active() ? G.state : Project.facts(id).st); return o && Paint.filament(f.paint, o.k, o.what, f.bed) === c ? 1 : 0; };
let finger = matchMedia('(hover: none)').matches; addEventListener('pointerdown', e => { const f = e.pointerType !== 'mouse'; if (f !== finger) { finger = f; if (on) setTimeout(draw); } }, true);
// nothing in the hand: the color it has shows in the box, and a drawer opens, so that one can reach the inside. Once more: it is shut again
function look(h, o) {
  if (!h) return; pill.classList.remove('nudge'); void pill.offsetWidth; pill.classList.add('nudge'); quiet = true; try { const s = h.k !== undefined ? { type: 'drawer', id: h.id, k: h.k } : { type: 'cab', id: h.id }, w = Workspace.sel; if (s.type === 'drawer' && w.type === 'drawer' && w.id === s.id && w.k === s.k && Stage.out > 0) Workspace.select({ type: 'cab', id: s.id }, { quiet: true, stayPage: true }); else Workspace.select(s, { quiet: true, stayPage: true }); } finally { quiet = false; } draw();
  const I = info(h.id), r = o && box.querySelector(`[data-c="${has(I.paint, { k: o.k, what: o.what }, I.bed)}"]`); if (r) { r.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); r.classList.remove('foundit'); void r.offsetWidth; r.classList.add('foundit'); }
}
const ARROW = c => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="20" cy="20" r="9.500" fill="${F(c).hex}" stroke="#fff" stroke-width="2.500"/><circle cx="20" cy="20" r="11.200" fill="none" stroke="#000" stroke-opacity=".55"/><path d="M2 2v15l3.800-3.500 2.700 6 2.800-1.300-2.700-5.800H14z" fill="#fff" stroke="#000" stroke-width="1.300" stroke-linejoin="round"/></svg>`)}") 2 2, crosshair`;
function over(e) { if (!on) return false; const h = trying ? null : Stage.hit(e.clientX, e.clientY); wear(h, e.clientX, e.clientY); canvas.style.cursor = brush && !trying ? ARROW(brush) : h ? 'pointer' : ''; return true; }

// ---------------------------------------------------------------- one color for another, everywhere
function picker(name, k, now, take, id) {
  Colors.pick({ id: id || 'pal-x', k: k || 'drawer', what: 'body', name, get: () => now, set: v => { if (v) take(v); }, look: true });
  const U = now ? all().filter(u => u.c !== now && soft(u.c) === (k === 'feet')) : []; let q = $('pal-in'); if (!q) { q = make('div'); q.id = 'pal-in'; $('pk-hues').before(q); $('picker').addEventListener('close', () => { q.hidden = true; }); }
  q.hidden = !U.length; if (U.length) { const d = make('div', 'chips'); d.append(...U.map(u => { const b = button('spool', undefined, () => take(u.c)); b.dataset.c = u.c; b.append(dot(u.c), make('span', '', F(u.c).name)); return b; })); q.replaceChildren(make('h3', '', 'In your project'), d, make('h3', '', 'All colors')); }
}
const shut = () => { if ($('picker').open) $('picker').close(); };
function recolor(c) { picker(`${called(c)}, everywhere`, soft(c) ? 'feet' : '', c, v => { shut(); if (v === c) return; if (all().some(u => u.c === v)) { asked = { from: c, to: v }; draw(); const a = box.querySelector('.pal-ask'); if (a) a.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else swap(c, v, false); }); }
// with the whole project chosen it is about all of its cabinets at once
const wide = () => !!window.Workspace && !!Workspace.sel && Workspace.sel.type === 'project';
function swap(from, to, both, ids) {
  const got = id => uses(info(id)).has(from), list1 = ids || (wide() ? cabs().filter(got) : got(active()) ? [active()] : cabs().filter(got)), put = c => c === from ? to : both && c === to ? from : c; let lost = 0; asked = null; if (brush === from) brush = to; seq = seq.map(put).filter((c, i, l) => both || l.indexOf(c) === i); extra = extra.filter(c => c !== from && c !== to);
  const done = change(list1, I => { const w = new Map(); for (const a of I.atoms) if (!/^text[:<]|^body<|^words$/.test(a.what)) { const c = has(I.paint, a, I.bed), v = put(c); if (v !== c) w.set(keyOf(a), v); } const n = solve(I, w), own1 = c => c ? put(c) : '', set = tint(I, { ink: own1, color: own1 }); lost += n.lost.length; return { paint: n.paint, ...(set ? { set } : {}) }; });
  const rest = many() ? cabs().filter(id => !list1.includes(id) && got(id)) : [], loc = list1.length > 1 ? (list1.length === cabs().length ? ' in all cabinets' : ` in ${list(list1.map(id => Project.call(id)))}`) : where(list1[0]);
  if (done) UI.tell(`${both ? `${F(from).name} and ${F(to).name} have changed places${loc}.` : `${F(from).name} is ${F(to).name} now${loc || ', everywhere'}.`}${lost ? ' Some words stay as they are, or nobody could read them.' : ''}`, true, ...(rest.length ? [['In all cabinets', () => swap(from, to, both, rest)]] : [])); else UI.tell(`${F(to).name} would not show there.`); draw();
}

// ---------------------------------------------------------------- ready ideas, tried on the person's own cabinet. The design only changes with Keep
const WARM = ['10200', '10300', '10400', '10501', '10601', '10700'], row = (n, f) => Array.from({ length: n }, (_, k) => f(k)), idea = (cabinet, d, more) => ({ cabinet, d, more });
const IDEAS = [['Rainbow', n => idea('10105', row(n, k => WARM[n < 6 ? Math.round(k * (n > 1 ? Math.min(5, n + 1) / (n - 1) : 0)) : k % 6])), 2], ['Two colors', n => idea('10100', row(n, () => '10604'))], ['Light to dark', n => idea('10105', row(n, k => ['10601', '10604', '10603', '10605'][n > 1 ? Math.round(k * 3 / (n - 1)) : 0])), 2], ['Every other', n => idea('10105', row(n, k => k % 2 ? '10100' : '10300')), 2], ...Colors.sets.map(s => [s[0], n => ({ set: s })])];
const spools = () => MyPrinters.spools.filter(c => !soft(c));
function paintOf([, f], I) {
  const x = f(I.L.length), was = I.paint, bed = I.bed, start = c => Filaments.other(bed) ? Filaments.start(c, bed) : c; let p;
  if (x.set) { p = copy(Colors.setOf(x.set)); if (!Object.keys(p.body).some(k => k !== 'feet')) p = { ...p, body: { ...p.body } }; } else { const top = x.d[x.d.length - 1]; p = { body: { cabinet: x.cabinet, drawer: x.d[0], label: '10100', carry_handle: top, lock_bar: top }, text: {}, use: {}, piece: {} }; x.d.forEach((c, k) => { if (c !== x.d[0]) p.piece[Paint.front(k)] = { body: c }; }); for (const k in p.body) p.body[k] = start(p.body[k]); for (const q of Object.values(p.piece)) q.body = start(q.body); }
  if (only) {      // the nearest of their own spools; two colors stay two as long as there are enough
    p.text = {}; if (!p.body.cabinet) p.body.cabinet = start('10105'); if (!p.body.drawer) p.body.drawer = start('10604'); const M = spools(), to = new Map(), pick = c => { if (!to.has(c)) { const free = M.filter(m => ![...to.values()].includes(m)), near = l => l.map(m => [Filaments.dist(F(m).hex, F(c).hex), m]).sort((a, b) => a[0] - b[0])[0]; to.set(c, (near(free) || near(M))[1]); } return to.get(c); };
    for (const g of Paint.GROUPS) if (!g.like && g.k !== 'feet' && !p.body[g.k] && g.body && I.atoms.some(a => a.g === g.k) && g.k !== 'bins') p.body[g.k] = start(g.body); const order = ['cabinet', 'drawer']; for (const k of [...order, ...Object.keys(p.body).filter(k => !order.includes(k) && k !== 'feet')]) p.body[k] = pick(p.body[k]); for (const q of Object.values(p.piece)) if (q.body) q.body = pick(q.body);
  }
  // (soft feet and the bins stay as they are)
  for (const w of ['body', 'text']) for (const k of ['feet', 'bins']) { delete p[w][k]; if ((was[w] || {})[k]) p[w][k] = was[w][k]; } if ((was.piece || {}).bins) p.piece.bins = copy(was.piece.bins); return p;
}
function attempt(x) { const I = info(active()); if (trying && trying[0] === x[0]) return; brush = ''; asked = null; trying = x; G.hooks.trial = paintOf(x, I); G.repaint(); UI.tell(''); draw(); }
function end(keep) {
  if (!trying) return; const x = trying, use = ids => { change(ids, I => ({ paint: paintOf(x, I) })); UI.tell(`${x[0]} is on ${ids.length > 1 ? 'all cabinets' : many() ? Project.call(ids[0]) : 'your cabinet'} now.`, true, ...(ids.length < 2 && real().length > 1 ? [['On all cabinets', () => use(real())]] : [])); };
  trying = null; delete G.hooks.trial; G.repaint(); if (keep) { seq = []; use([active()]); } draw();
}
const real = () => cabs().filter(id => !Project.isOwn(Project.item(id).state));
function mini(p, I) { const m = make('span', 'pal-mini'), c = (k, w = 'body') => F(Paint.filament(p, k, w, I.bed)).hex; m.style.background = c('cabinet_top'); for (let k = Math.min(I.L.length, 5) - 1; k >= 0; k--) { const i = make('i'); i.style.background = c(Paint.front(k)); i.style.setProperty('--l', c(Paint.label(k))); m.append(i); } return m; }

const BRUSH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 3.500l-9.500 9.500M11 13c-3-.6-5.200 1.400-5.200 4 0 1.600-1 2.600-2.800 3 5.500 1.200 9.700-.6 9.700-4.500 0-1-.6-2-1.700-2.500z"/></svg>';
// ---------------------------------------------------------------- the panel, the pill in the picture and the button that opens it
const box = make('section'), pill = make('div'), go = button('', 'Colors', () => open()), top = make('div', 'pal-top'), rows = make('div', 'pal-box'), worded = make('p', 'pal-on'), dear = make('p', 'pal-foot pal-cost'), late = make('div'), title = make('h3', 'pal-title'), parts = make('div', 'pal-parts'), foot = make('p', 'pal-foot'), more = make('details', 'pal-more'), own = make('label', 'bool');
box.id = 'palette'; box.hidden = true; box.setAttribute('aria-label', 'Colors'); pill.id = 'palpill'; pill.hidden = true; pill.setAttribute('role', 'status'); go.id = 'colorsgo'; parts.id = 'palparts';
{ const t1 = Look.bar('Colors', () => shutAll()), h = t1.querySelector('h2'); h.id = 'h-palette'; t1.querySelector('.wayback').id = 'paldone'; h.after(make('span', 'pal-at')); top.append(t1); const T = $('themes'), i = make('input'), t = make('span'); T.className = 'pal-ideas'; T.replaceChildren(); T.setAttribute('role', 'group'); i.type = 'checkbox'; i.id = 'palmine'; i.addEventListener('change', () => { only = i.checked; const x = trying; if (x) { trying = null; attempt(x); } draw(); }); t.append(make('span', 't', 'Only with my spools'), make('span', 'note')); own.append(t, i); }
const hi = make('h3', '', 'Ideas for your cabinet'); hi.id = 'h-ideas'; $('themes').setAttribute('aria-labelledby', 'h-ideas');
const need = make('details', 'pal-more'); need.id = 'palshop'; need.append(make('summary', '', 'You need these filaments'), $('shop1'), $('jointnote')); more.id = 'palevery'; more.append(make('summary', '', 'Every single part'), ...['swatches', 'cwarn', 'swapnote', 'frontsbox', 'g-pieces'].map($)); title.innerHTML = `${BRUSH}<span>Palette</span>`; rows.setAttribute('role', 'group'); rows.setAttribute('aria-label', 'Palette'); worded.setAttribute('aria-live', 'polite'); box.append(top, title, rows, worded, dear, late, parts, hi, $('themes'), own, foot, need, more);
$('panes').before(box); $('stage').append(pill, tagged);
// on a phone the box is one row to push sideways: it fades out where there is more of it
function sides() { const s = rows.classList.contains('strip'); rows.classList.toggle('before', s && rows.scrollLeft > 4); rows.classList.toggle('after', s && rows.scrollLeft + rows.clientWidth < rows.scrollWidth - 4); }
rows.addEventListener('scroll', sides, { passive: true }); new ResizeObserver(sides).observe(rows); $('fit').before(go);
let drawn = '', dots1 = '', opened = new Set();
// a kind in the list: one button for all of it, and an arrow that opens the single ones, each with its name
const chip = (cls, colors, text) => { const b = button(cls), x = make('span', 'dots'); x.append(...colors.slice(0, 3).map(dot)); b.append(x, make('span', '', text)); b.setAttribute('aria-pressed', String(colors.length === 1 && colors[0] === brush)); return b; };
const lit = (b, f) => { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') lights(f); }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') lights(null); }); };
function byName(I, k) {
  const at = a => has(I.paint, a, I.bed), l = atomsOf(I, k), cs = [...new Set(l.map(at))], word = cap(k.key === 'fronts' ? 'drawer front' : k.key === 'inside' ? 'inside of drawers' : k.name), A = new Set(l.map(keyOf)), id = I.id, key = k.key;
  const b = chip('', cs, word); b.id = 'pal-k-' + key; b.dataset.f = 'k' + key; b.dataset.k = key; lit(b, (m, i) => { const o = tagOf(m); return o && i === id && A.has(keyOf(o)) ? 1 : 0; });
  b.addEventListener('click', () => { if (brush) giveKind(k, brush); else { end(false); picker(word, key === 'feet' ? 'feet' : '', cs.length === 1 ? cs[0] : '', v => { shut(); giveKind(k, v); }, b.id); } });
  const T = singles(I, k), cell = make('div', 'pal-cell'); cell.append(b); if (T.length < 2) return [cell]; const is = opened.has(key), y = button('pal-open', undefined, () => { is ? opened.delete(key) : opened.add(key); drawn = ''; draw(); }); y.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
  y.dataset.f = 'o' + key; y.dataset.open = key; y.setAttribute('aria-expanded', String(is)); y.setAttribute('aria-label', `${word}, one by one`); y.title = 'One by one'; cell.append(y); if (!is) return [cell]; cell.classList.add('open');
  const d = make('div', 'pal-one'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', `${word}, one by one`);
  d.append(...T.map((w, n) => { const c = w.bin ? w.color : at(w.l[0]), x = chip('', [c], w.short); x.id = `pal-1-${key}-${n}`; x.dataset.f = '1' + key + n; x.dataset.one = w.name; x.setAttribute('aria-label', w.name); const a = w.bin ? null : keyOf(w.l[0]);
    lit(x, (m, i) => { if (i !== id) return 0; if (w.bin) { const [u, q, , j] = m.userData.id.split(' '); return u === 'bin' && Number(q) === w.bin[0] && Number(j) === w.bin[1] ? 1 : 0; } const o = tagOf(m); return o && keyOf(o) === a ? 1 : 0; });
    x.addEventListener('click', () => { if (brush) put1(w, brush); else { end(false); picker(w.name, '', c, v => { shut(); put1(w, v); }, x.id); } }); return x; }));
  return [cell, d];
}
// (from the top drawer down, as one sees them)
function singles(I, k) {
  if (k.key === 'bins') return binsOf(I).map(([d, i, q], _, l) => { const w = oneBin(I, d, i, 'color'), t = w.name; return { ...w, short: l.filter(b => Things.title(b[2]) === t).length > 1 && I.L.length > 1 ? `${t} (${nameOf(I, d)})` : t, color: Paint.filament(I.paint, 'bins', Things.find(q[6], 'color') ? 'body<' + Things.find(q[6], 'color') : 'body', I.bed) }; });
  if (['locks', 'ink'].includes(k.key)) return []; const own = ['drawers', 'fronts', 'handles', 'label', 'words'].includes(k.key);
  return atomsOf(I, k.key === 'drawers' ? kind('fronts') : k).map(a => ({ ...single(I, a), n: Paint.piece(a.k).n ?? -1 })).sort((a, b) => b.n - a.n).map(w => ({ ...w, short: own ? cap(nameOf(I, w.n)) : w.name }));
}
function draw() {
  if (!Project.now) return; const id = active(), I = info(id), U = all(), codes = U.map(u => u.c);
  { const d = codes.slice(0, 4), key = d.join(); if (key !== dots1) { dots1 = key; const s = make('span', 'dots'); s.append(...d.map(dot)); go.replaceChildren(s, make('span', '', 'Colors')); } } document.body.classList.toggle('palette-on', on); box.hidden = !on; pill.hidden = !on || !I.atoms.length; if (window.Stage) Stage.plain(on); if (!on) { drawn = ''; return; }
  extra = extra.filter(c => !codes.includes(c)); if (brush && !codes.includes(brush) && !extra.includes(brush)) extra.push(brush); const now = [...U, ...extra.map(c => ({ c, words: ['not used yet'], here: true, idle: true }))]; seq = [...seq, ...now.map(u => u.c).filter(c => !seq.includes(c))];      /* (a color keeps its place, also when Undo takes it away and brings it back) */ 
  if (asked && (!codes.includes(asked.from) || !codes.includes(asked.to))) asked = null; const s = small.matches, spent = codes.length, key = J([finger, now, seq, brush, asked, trying && trying[0], s, tall.matches, only, spools(), spent, id, I.L.length, I.paint, I.bed, many() && Project.call(id), I.atoms.length]); if (key === drawn) return; drawn = key;
  const f = document.activeElement, foc = f && box.contains(f) && f.dataset.f, side = rows.scrollLeft;
  top.querySelector('.pal-at').textContent = many() ? Project.call(id) : ''; const press = finger ? 'Tap' : 'Click'; rows.classList.toggle('strip', s);
  let q = null; if (asked) { const { from, to } = asked, d = make('div'); q = make('div', 'pal-ask', `${F(to).name} is there already.`); d.append(button('primary', 'Swap the two', () => swap(from, to, true)), button('', `Make both ${F(to).name}`, () => swap(from, to, false))); q.append(d); }
  const on1 = c => { const u = now.find(u => u.c === c); worded.classList.toggle('one', c !== brush); worded.replaceChildren(...(u ? [make('b', '', called(c)), u.idle ? ' is not used yet.' : ` is on: ${u.words.join(', ')}.`] : [`Pick a color, then ${press.toLowerCase()} parts.`])); };      // (one line while the mouse only looks, so nothing under it moves)
  { const x = price(I), t = much(x, I.bed) ? `Drawers in one piece with several colors take ${cost(x, I.bed)} to print.${Paint.tones(I.paint, I.L, I.get, I.bed).some(t => t.parts.some(p => !/bottom/.test(p[0]))) ? ' Another color for the bottom alone takes the least.' : ''}` : ''; dear.textContent = t; dear.hidden = !t; }
  rows.replaceChildren(...seq.flatMap(c => {
    const u = now.find(u => u.c === c); if (!u) return []; const b = button('pal-blob', undefined, () => { end(false); asked = null; brush = brush === c ? '' : c; UI.tell(''); draw(); reveal(); if (finger && brush) show(); }), i = make('i'); b.dataset.c = c; b.dataset.f = 'c' + c; b.dataset.on = cap(u.words.join(', ')); i.style.setProperty('--c', F(c).hex); if (brush === c) i.innerHTML = BRUSH; b.append(i, make('span', '', called(c))); b.setAttribute('aria-pressed', String(brush === c)); b.setAttribute('aria-label', `${called(c)}, ${u.idle ? 'not used yet' : 'on ' + u.words.join(', ')}`);
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { on1(c); if (!u.idle) lights(wearing(c)); } }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { on1(brush); lights(null); } }); return [b];
  }), (() => { const b = button('pal-blob pal-add', undefined, () => picker('Another color', '', '', v => { shut(); end(false); if (!codes.includes(v) && !extra.includes(v)) extra.push(v); brush = v; draw(); reveal(); if (finger) show(); })); b.id = 'pal-x'; b.dataset.f = 'add'; b.append(make('i', '', '+'), make('span', '', 'New color')); return b; })()); rows.scrollLeft = side; sides(); worded.style.minHeight = ''; on1(brush); if (brush) worded.style.minHeight = worded.offsetHeight + 'px'; late.replaceChildren(...(q ? [q] : []));
  // a drawer one has already, without bins: there is nothing to paint in it yet
  const none = !I.atoms.length; title.hidden = rows.hidden = none && !codes.length; foot.hidden = need.hidden = more.hidden = none; if (none) { worded.replaceChildren(`There is nothing to paint in ${Project.call(id)} yet. Put a bin in first.`); late.replaceChildren(button('primary pal-none', '+ Add a bin', () => { shutAll(true); Workspace.act('add bin', { type: 'cab', id }); })); }
  // what is too small to hit in the picture, hidden, or for all of a kind
  const K = (brush && soft(brush) ? [kind('feet')] : [...(I.L.length > 1 ? [ALL] : []), ...KINDS.filter(k => !(brush && k.key === 'feet') && !(k.key === 'fronts' && I.L.length > 1))]).filter(k => atomsOf(I, k).length); parts.hidden = !K.length;
  parts.replaceChildren(make('h3', '', 'Parts by name'), make('p', 'pal-hint', brush ? `${press} one to paint it ${called(brush)}.` : `${press} one to choose its color.`), ...(K.length ? [(() => { const d = make('div', 'pal-kinds'); d.append(...K.flatMap(k => byName(I, k))); return d; })()] : []), ...(brush && codes.includes(brush) ? [(() => { const c = brush, b = button('ch', undefined, () => recolor(c)); b.dataset.f = 'change'; b.append(dot(c), make('span', '', `Change ${called(c)} everywhere`)); return b; })()] : []));
  const T = I.L.length ? IDEAS.filter(x => I.L.length >= (x[2] || 1)) : []; hi.hidden = $('themes').hidden = !T.length; hi.textContent = many() ? `Ideas for ${Project.call(id)}` : 'Ideas for your cabinet'; $('themes').replaceChildren(...T.map(x => { const b = button('pal-idea', undefined, () => attempt(x)); b.dataset.f = 'i' + x[0]; b.append(mini(paintOf(x, I), I), make('span', '', x[0])); b.setAttribute('aria-pressed', String(!!trying && trying[0] === x[0])); return b; }));
  const m = spools().length; own.hidden = !m || !T.length; if (!m) only = false; $('palmine').checked = only; own.querySelector('.note').textContent = `${m} ${m === 1 ? 'spool' : 'spools'} on this device`; foot.textContent = `${spent} ${spent === 1 ? 'spool' : 'spools'}${many() ? ' for the whole project' : ''}.${spent > 2 ? ' Fewer colors print faster.' : ''}`;
  if (trying) pill.replaceChildren(make('span', '', `Trying ${trying[0]}`), button('', 'Back', () => end(false)), button('primary', 'Keep', () => end(true)));
  else if (brush) { const c = brush, b = button('', 'Put it down', () => { brush = ''; draw(); }), t = make('span', 'pal-do', `${press} what should be `); b.id = 'palstop'; b.setAttribute('aria-label', `Put ${called(c)} down`); t.append(make('b', '', called(c))); pill.replaceChildren(dot(c), t, b); }
  else { const a = make('i', 'pal-to'); a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${(s || innerWidth < 1000) && tall.matches ? 'M12 4v16M6 14l6 6 6-6' : 'M4 12h16M14 6l6 6-6 6'}"/></svg>`; pill.replaceChildren(make('span', '', 'Pick a color'), a); }
  pill.classList.toggle('ask', !brush && !trying); if (!brush || trying) { bare(); if (flash) { clearTimeout(flash); flash = 0; Stage.choose(null); } }
  if (foc) { const e = [...box.querySelectorAll('[data-f]')].find(e => e.dataset.f === foc); if (e) e.focus({ preventScroll: true }); }
}
const reveal = () => { const b = rows.querySelector('[aria-pressed=true]'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' }); };
function open() { if (!Project.now) return false; if (!on) { quiet = true; Look.opened('colors', shutAll, { narrow: true }); quiet = false; on = true; seq = []; extra = []; brush = ''; only = false; canvas.style.cursor = ''; draw(); box.scrollTop = 0; UI.focusOn($('h-palette')); } return true; }
function shutAll(stay) { if (!on) return; end(false); on = false; brush = ''; asked = null; bare(); clearTimeout(flash); Stage.choose(null); canvas.style.cursor = ''; draw(); Look.closed('colors'); if (!stay) UI.focusOn(go); }

// Escape: first the color goes down, then the colors close
addEventListener('keydown', e => { if (e.key !== 'Escape' || !on || document.querySelector('dialog[open]') || !$('wsmenu').hidden || html.classList.contains('intro-on')) return; e.preventDefault(); e.stopImmediatePropagation(); if (trying) end(false); else if (asked) { asked = null; draw(); } else if (brush) { brush = ''; draw(); } else shutAll(); }, true);
// (another thing in the list: the colors stay, and are those of its cabinet. Another page: look.js closes them)
for (const m of [small, tall]) m.addEventListener('change', draw);
{ const c = G.on.changed; G.on.changed = () => { if (trying && !mine) { trying = null; delete G.hooks.trial; G.repaint(); } c(); draw(); }; const s = G.on.shown; G.on.shown = () => { s(); draw(); }; const t = G.on.tab; G.on.tab = n => { t(n); if (!quiet && n !== 'Item') shutAll(true); }; }
Project.on(() => draw());
window.Palette = { meant: (h, f) => { const w = meant(h, f); return w && { name: w.name, no: !!w.no, atoms: (w.l || []).map(keyOf) }; }, open, close: () => shutAll(true), tap, over, get on() { return on; }, get brush() { return brush; }, get trying() { return trying && trying[0]; }, solve, info, uses: id => [...uses(info(id || active()))] };
draw();
}
