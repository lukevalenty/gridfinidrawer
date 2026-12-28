// Colors: a paint box with every color of the project once. Pick one up, then click what should have it, in the picture. What a color is on is said only while it is looked at or in the hand: the box is no list of settings.
// Under it, on its own, the parts by name: with a color in the hand a click paints them, without one it asks which color.
// Ready ideas are tried on the person's own cabinet first. The full table with every single part (colors.js) is folded away at the end.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, S = Project.S;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text, f) => { const b = make('button', cls, text); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
const F = c => Filaments.get(c), dot = c => Colors.dot(F(c)), cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1], copy = o => JSON.parse(JSON.stringify(o)), J = JSON.stringify;
const soft = c => F(c).family === 'TPU', called = c => F(c).name + (soft(c) ? ', soft' : ''), small = matchMedia('(max-width:700px),(max-height:520px)');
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
      const o = Paint.ofPart(part, piece), q = Paint.piece(o.k); if (q.of === 'drawer_face' && e.drawers) for (const d of e.drawers) add(Paint.front(d), o.what);
      else if (q.g === 'label' && /^labels/.test(e.part)) L.forEach((_, d) => { if (o.what === 'body' || said(d)) add(Paint.label(d), o.what); }); else add(o.k, o.what);
    }
    known.set(id, k = { key, L, atoms: [...set.values()] });
  }
  return { id, st: f.st, get: f.get, bed: f.st.bed, L: k.L, atoms: k.atoms, paint: f.st.paint };
}
const keyOf = a => a.k + '|' + a.what, isFront = a => Paint.piece(a.k).of === 'drawer_face', has = (paint, a, bed) => Paint.filament(paint, a.k, a.what, bed), nameOf = (I, k) => { const t = I.L[k] && I.get('label_holder') && I.get('label_style') !== 'blank' ? I.L[k].text : ''; return t || (I.L.length > 1 ? `Drawer ${k + 1}` : 'The drawer'); };
// the kinds of things: [key, in the list, at the beginning of a sentence, which atoms]
const body = g => a => a.g === g && a.what === 'body', inkOf = a => a.g === 'bins' && a.what !== 'body' || a.what === 'words';
const KINDS = [
  ['fronts', 'drawer fronts', 'All drawer fronts are', a => a.what === 'body' && isFront(a)], ['inside', 'drawer sides', 'The sides and bottoms of the drawers are', a => body('drawer')(a) && !isFront(a)], ['handles', 'drawer handles', 'The drawer handles are', body('handles')],
  ['cabinet', 'cabinet', 'The cabinet is', body('cabinet')], ['slider', 'sliders', 'The sliders are', body('slider')], ['levers', 'levers', 'The levers are', a => a.what === 'use' && (a.g === 'slider' || a.g === 'drawer')],
  ['label', 'labels', 'All labels are', body('label')], ['words', 'words on labels', 'The words on all labels are', a => a.g === 'label' && a.what === 'text'], ['carry_handle', 'carry handle', 'The carry handle is', body('carry_handle')], ['ch_dowel', 'handle pins', 'The handle pins are', body('ch_dowel')],
  ['lock_bar', 'lock bar', 'The lock bar is', body('lock_bar')], ['lock_portal', 'lock frame', 'The lock frame is', body('lock_portal')], ['locks', 'lock symbols', 'The lock symbols are', a => a.what === 'use' && (a.g === 'cabinet' || a.g === 'lock_bar')], ['feet', 'feet', 'The feet are', body('feet')],
  ['joining', 'joining keys', 'The joining keys are', body('joining')], ['bins', 'bins', 'All bins are', body('bins')], ['ink', 'words on bins', 'The words on all bins are', inkOf], ['names', 'part names', 'The part names are', a => a.what === 'text' && a.g !== 'label' && a.g !== 'bins'],
].map(([key, name, say, of]) => ({ key, name, say, of })), kind = k => KINDS.find(x => x.key === k);
// (all drawers: also their handles, unless these have a color of their own)
const ALL = { key: 'drawers', name: 'all drawers', say: 'All drawers are', of: (a, I) => kind('fronts').of(a) || kind('inside').of(a) || a.g === 'handles' && !(I.paint.body || {}).handles };
const atomsOf = (I, K) => I.atoms.filter(a => K.of(a, I));
// every color of a cabinet: [code, [words]]
function uses(I) {
  const m = new Map(), add = (c, t) => { if (!m.has(c)) m.set(c, []); if (t && !m.get(c).includes(t)) m.get(c).push(t); }, at = a => has(I.paint, a, I.bed);
  const front = new Map(); for (const a of atomsOf(I, kind('fronts'))) { const c = at(a); front.set(c, [...(front.get(c) || []), Paint.piece(a.k).n]); } const inner = [...new Set(atomsOf(I, kind('inside')).map(at))];
  const n = I.L.length, short = ks => ks.length > 3 ? `${ks.length} drawers` : list(ks.slice().sort((a, b) => b - a).map(k => nameOf(I, k)));
  for (const [c, ks] of front) add(c, ks.length < n ? short(ks) : n < 2 ? 'the drawer' : inner.length && !(inner.length === 1 && inner[0] === c) ? 'all drawer fronts' : 'all drawers'); const whole = front.size === 1 && inner.length === 1 && inner[0] === [...front.keys()][0]; if (!whole) for (const c of inner) add(c, inner.length > 1 ? 'some drawer sides' : 'drawer sides');
  for (const K of KINDS.slice(2)) { const by = new Map(); for (const a of atomsOf(I, K)) { const c = at(a); by.set(c, [...(by.get(c) || []), a]); } for (const [c, l] of by) add(c, by.size < 2 ? K.name : l.length > 2 || !['cabinet', 'slider', 'label'].includes(K.key) ? `some ${K.name}` : list(l.map(a => K.key === 'label' ? `label ${nameOf(I, Paint.piece(a.k).n)}` : Paint.piece(a.k).name.toLowerCase()))); }
  return m;
}
// the same for all of the project: the ones of the cabinet one works on first
function all() {
  const own = uses(info(active())), out = [...own].map(([c, w]) => ({ c, words: w, here: true })); if (!many()) return out;
  for (const id of cabs()) if (id !== active()) for (const [c] of uses(info(id))) { let x = out.find(o => o.c === c); if (!x) out.push(x = { c, words: [], here: false, at: [] }); if (!x.here) x.at.push(Project.call(id)); } for (const x of out) if (!x.here) x.words = [`in ${list(x.at)}`]; return out;
}

// ---------------------------------------------------------------- new colors. want: atom -> color; everything else keeps the color it has now, also what took its color from a changed one
function solve(I, want) {
  const { atoms, bed } = I, P = { body: {}, text: {}, use: {}, piece: {}, ...copy(I.paint) }, at = a => has(P, a, bed), before = new Map(atoms.map(a => [keyOf(a), at(a)])), goal = a => want.get(keyOf(a)) ?? before.get(keyOf(a)), alike = l => l.length > 0 && new Set(l.map(goal)).size === 1;
  const wanted = l => l.some(a => want.has(keyOf(a)) && goal(a) !== before.get(keyOf(a))), forget = (k, what) => { const q = P.piece[k]; if (q) { delete q[what]; if (!Object.keys(q).length) delete P.piece[k]; } }, pin = a => { if (at(a) !== goal(a)) (P.piece[a.k] = P.piece[a.k] || {})[a.what] = goal(a); };
  // (a color that is there anyway is not kept)
  const put = (box, k, v, l) => { delete P[box][k]; if (l.some(a => at(a) !== goal(a))) P[box][k] = v; };
  for (const g of Paint.GROUPS) {
    const l = atoms.filter(a => a.what === 'body' && a.g === g.k); if (!wanted(l)) continue; const fronts = l.filter(isFront), rest = l.filter(a => !isFront(a)), base = alike(l) ? goal(l[0]) : alike(rest) ? goal(rest[0]) : Paint.groupFilament(P, g.k, 'body', bed);
    for (const a of l) forget(a.k, 'body'); if (g.k === 'drawer') forget('drawer_face', 'body'); delete P.body[g.k]; if (Paint.groupFilament(P, g.k, 'body', bed) !== base) P.body[g.k] = base;
    if (fronts.length > 1 && rest.length && alike(fronts) && goal(fronts[0]) !== base) P.piece.drawer_face = { ...P.piece.drawer_face, body: goal(fronts[0]) }; l.forEach(pin);
    for (const h of Paint.GROUPS.filter(h => h.like === g.k)) { const l = atoms.filter(a => a.what === 'body' && a.g === h.k); if (l.some(a => at(a) !== goal(a))) P.body[h.k] = goal(l[0]); }
  }
  for (const what of ['text', 'use']) {
    const apart = g => what === 'text' && (g === 'label' || g === 'bins'), T = atoms.filter(a => a.what === what), one = (g, l) => { if (!wanted(l)) return; if (alike(l)) { for (const a of l) { forget(a.k, what); if (Paint.piece(a.k).of) forget(Paint.piece(a.k).of, what); } put(what, g, goal(l[0]), l); } l.forEach(pin); };
    const share = T.filter(a => !apart(a.g)); if (wanted(share) && alike(share)) { for (const a of share) { forget(a.k, what); delete P[what][a.g]; if (Paint.piece(a.k).of) forget(Paint.piece(a.k).of, what); } put(what, 'all', goal(share[0]), share); }
    for (const g of Paint.GROUPS) one(g.k, T.filter(a => a.g === g.k));
    // (what had its color only from the one for all: it keeps it. Text on something that has another color now may turn black or white)
    const still = a => at({ k: a.k, what: 'body' }) === has(I.paint, { k: a.k, what: 'body' }, bed); for (const g of ['label', 'bins']) { const l = T.filter(a => a.g === g && still(a)); if (l.length && alike(l) && l.some(a => at(a) !== goal(a)) && !l.some(a => ((P.piece[a.k] || {})[what]))) P[what][g] = goal(l[0]); } for (const a of T) if (still(a) && !want.has(keyOf(a))) pin(a);
  }
  return { paint: P, lost: atoms.filter(a => want.has(keyOf(a)) && at(a) !== goal(a)) };
}
// the words on single bins keep their color with the bin. f: color ('': as on all bins) -> color; only: [drawer, bin]
function inks(I, f, only) {
  const own = !!I.get('only_bins'); let n = 0; const bins = (l, k) => (l || []).map((q, i) => { const was = Things.find(q[6], 'ink') || ''; if (only && (only[0] !== k || only[1] !== i)) return q; const v = f(was); if (v === was) return q; n++; const o = q.slice(); o[6] = q[6].filter(x => x[0] !== 'ink'); if (v) o[6].push(['ink', v]); return Things.bin(o); });
  if (own) { const l = bins(I.get('own_drawer_things'), 0); return n ? { own_drawer_things: l } : null; } const L = I.L.map((d, k) => ({ ...d, things: bins(d.things, k) })); return n ? Drawers.save(L, I.get) : null;
}
// One step for Undo, in one cabinet or in several. f(I) -> { paint, set }, set: other settings. false: nothing changed
const canon = p => J(['body', 'text', 'use', 'piece'].map(w => Object.entries((p || {})[w] || {}).map(([k, v]) => [k, typeof v === 'string' ? v : Object.entries(v).sort()]).sort((a, b) => a[0] < b[0] ? -1 : 1)));
function change(ids, f) {
  const N = ids.map(id => [id, info(id), f(info(id))]).filter(([, I, n]) => n && (n.set || canon(n.paint) !== canon(I.paint))); if (!N.length) return false; mine = true;
  try {
    if (N.length === 1 && N[0][0] === active()) { const n = N[0][2]; G.state.paint = n.paint; if (n.set) G.setMany(n.set); G.repaint(); if (!n.set) G.save(); }
    else Project.change(q => { for (const [id, , n] of N) { const i = Project.item(id, q); i.state = { ...(n.set ? S.withParams({ state: i.state }, n.set).state : i.state), paint: n.paint }; } });
  } finally { mine = false; } draw(); return true;
}
const toAll = (I, c) => inks(I, () => '');
// one color for these atoms of these cabinets, and the words for it. pick(I) -> [atoms]; say: `All labels are`; fix: [[words, f] ...]
function give(ids, pick, c, say, fix = [], only) {
  let lost = 0, got = 0; const done = change(ids, I => { const l = pick(I).filter(a => soft(c) === (a.g === 'feet')); if (!l.length) return null; const bins = l.filter(inkOf), w = new Map(l.map(a => [keyOf(inkOf(a) ? { k: 'bins', what: 'text' } : a), c])); if (only) return { paint: copy(I.paint), set: inks(I, () => c, only) }; const n = solve(I, w); lost += n.lost.length; got += l.length - n.lost.length; const set = bins.length ? toAll(I, c) : null; return n.lost.length && n.lost.length === l.length ? null : { paint: n.paint, ...(set ? { set } : {}) }; });
  const S = ids.length > 1 ? say === 'The cabinet is' ? 'All cabinets are' : say.replace(/ (is|are)$/, ' in all cabinets $1') : many() && !/^The cabinet is$/.test(say) ? say.replace(/ (is|are)$/, `${where(ids[0])} $1`) : many() ? `${Project.call(ids[0])} is` : say;
  if (done) UI.tell(`${S} ${F(c).name} now.${lost ? ' Where it would not show, it is black or white.' : ''}`, true, ...fix); else if (lost && !got) UI.tell(`${F(c).name} would not show there.`); else UI.tell(`${S} ${F(c).name} already.`, false, ...fix);
}
const everywhere = (pick, c, say) => many() ? [['In all cabinets', () => give(cabs(), pick, c, say)]] : [];
function giveKind(K, c, id = active(), more = []) { const pick = I => atomsOf(I, K); give([id], pick, c, K.say, [...more, ...everywhere(pick, c, K.say)]); }

// ---------------------------------------------------------------- a tap in the picture. true: it was for the colors
let on = false, brush = '', extra = [], asked = null, trying = null, only = false, seq = [], mine = false, quiet = false;
function tap(e) { const y = tap1(e); if (y) { if (e.pointerType === 'mouse' && brush && !trying) { bare(true); wear(Stage.hit(e.clientX, e.clientY), e.clientX, e.clientY); } else bare(); } return y; }
function tap1(e) {
  if (!on) return false; bare(); if (trying) return true; const h = Stage.hit(e.clientX, e.clientY), o = h && h.tag && Paint.ofHex(h.tag); if (!brush) { look(h, o); return true; } if (!o) return true;
  const finger = e.pointerType !== 'mouse', I = info(h.id), g = Paint.piece(o.k).g, c = brush, was = copy(I.paint);
  if (soft(c) !== (g === 'feet')) { if (g === 'feet') UI.tell('The feet are soft. They need a soft color.', false, ['Choose one', () => recolor(has(I.paint, { k: 'feet', what: 'body' }, I.bed))]); else UI.tell(`${called(c)}, is only for the feet.`); return true; }
  // (letters are too thin for a finger: it means what they are on)
  const what = o.what.startsWith('text') && finger && g !== 'label' ? 'body' : o.what, n = Paint.piece(o.k).n ?? h.k;
  if (what === 'use') giveKind(kind(g === 'cabinet' || g === 'lock_bar' ? 'locks' : 'levers'), c, h.id);
  else if (o.what === 'words' || g === 'bins' && what !== 'body') { if (o.what === 'words' || h.i === undefined) giveKind(kind('ink'), c, h.id); else give([h.id], I => atomsOf(I, kind('ink')).slice(0, 1), c, 'The words on this bin are', [['All bins', () => giveKind(kind('ink'), c, h.id)]], [h.k || 0, h.i]); }
  else if (g === 'label') { const w = what === 'body' || finger ? 'body' : 'text', K = kind(w === 'body' ? 'label' : 'words'), a = Paint.piece(o.k).of ? o.k : 'labels', one = w === 'body' ? 'text' : 'body', it = (w, more) => give([h.id], I => I.atoms.filter(x => x.k === a && x.what === w), c, `${w === 'body' ? 'The label' : 'The word'} ${nameOf(I, n)} is`, more), every = [`All ${w === 'body' ? 'labels' : 'words'}`, () => giveKind(K, c, h.id)]; if (I.L.length < 2) giveKind(K, c, h.id); else it(w, [every, ...(finger && I.atoms.some(x => x.k === a && x.what === one) ? [['Only the word', () => { G.undo(); it(one, [['All words', () => giveKind(kind('words'), c, h.id)]]); }]] : [])]); }
  else if (what === 'text') giveKind(kind('names'), c, h.id);
  else if (Paint.piece(o.k).of === 'drawer_face') { if (I.L.length < 2) giveKind({ ...ALL, say: 'The drawer is' }, c, h.id); else give([h.id], I => I.atoms.filter(a => a.k === o.k && a.what === 'body'), c, `${nameOf(I, n)} is`, [['All drawers', () => giveKind(ALL, c, h.id)]]); }
  else if (g === 'drawer') giveKind(kind('inside'), c, h.id, [['The fronts too', () => giveKind(ALL, c, h.id)]]);
  else { const K = kind(g), l = atomsOf(I, K), p = Paint.piece(o.k), just = g === 'cabinet' ? { cabinet_top: 'the top', cabinet_side_left: 'this side', cabinet_side_right: 'this side', cabinet_bottom: 'the bottom', cabinet_back: 'the back', floor_base: 'the base' }[o.k] : g === 'slider' ? `the ${o.k === 'slider_left' ? 'left' : 'right'} ones` : '';
    giveKind(K, c, h.id, l.length > 1 && just ? [[`Only ${just}`, () => { change([h.id], J => ({ paint: solve({ ...J, paint: was }, new Map([[`${o.k}|body`, c]])).paint })); UI.tell(`${cap(just.replace('this side', p.name.toLowerCase().replace(' cabinet', ' side')).replace(/^(left|right) side/, 'the $1 side').replace('left ones', 'left sliders').replace('right ones', 'right sliders'))}${where(h.id)} ${g === 'slider' ? 'are' : 'is'} ${F(c).name} now.`, true); }]] : []); }
  return true;
}
// what a tap here would paint, and what that is called. null: nothing. no: this color does not go there
function meant(h, finger) {
  const o = h && h.tag && Paint.ofHex(h.tag); if (!o) return null; const I = info(h.id), p = Paint.piece(o.k), g = p.g, one = I.L.length < 2; if (soft(brush) !== (g === 'feet')) return { no: true, name: g === 'feet' ? 'The feet need a soft color' : 'This soft color is only for the feet' };
  const what = o.what.startsWith('text') && finger && g !== 'label' ? 'body' : o.what, n = p.n ?? h.k, K = (k, name) => ({ I, name: name || cap(kind(k).name), l: atomsOf(I, kind(k)) }), only = (name, k, w) => ({ I, name, l: I.atoms.filter(a => a.k === k && a.what === w) });
  if (what === 'use') return K(g === 'cabinet' || g === 'lock_bar' ? 'locks' : 'levers'); if (o.what === 'words' || g === 'bins' && what !== 'body') return o.what === 'words' || h.i === undefined ? K('ink') : { ...K('ink', 'Words on this bin'), bin: [h.k || 0, h.i] };
  if (g === 'label') { const w = what === 'body' || finger ? 'body' : 'text'; return one ? K(w === 'body' ? 'label' : 'words') : only(`${w === 'body' ? 'Label' : 'Word'} ${nameOf(I, n)}`, p.of ? o.k : 'labels', w); } if (what === 'text') return K('names');
  if (p.of === 'drawer_face') return one ? { I, name: 'Drawer', l: atomsOf(I, ALL) } : only(`Front of ${nameOf(I, n)}`, o.k, 'body'); return g === 'drawer' ? K('inside', 'Inside of drawers') : K(g);
}
// before the click: the part under the mouse wears the color already, with a line round it and its name beside it. Only the picture; the paint is worked out as the click does it, so words that would not show turn black or white here too
const tagged = make('div'), tagOf = m => Paint.ofHex(m.userData.hex || m.userData.tag); tagged.id = 'palname'; tagged.hidden = true; let worn = [], worn1 = '', flash = 0;
function bare(keep) { if (!worn1) return; worn1 = ''; if (!keep) for (const [m, c] of worn) m.color.copy(c); worn = []; tagged.hidden = true; Stage.choose(null); }
function wear(h, x, y) {
  const w = brush && !trying ? meant(h, false) : null; if (!w) { bare(); return; } const key = J([h.id, w.name, w.bin, brush, G.stamp]);
  if (key !== worn1) {
    bare(); clearTimeout(flash); worn1 = key; let name = w.name, see = null; if (!w.no) {
      const { I } = w, set = new Set(w.l.map(keyOf)), n = solve(I, new Map(w.l.map(a => [keyOf(inkOf(a) ? { k: 'bins', what: 'text' } : a), brush]))), inks = w.l.some(inkOf), M = h.id === active() ? G.view.meshes : (Stage.others(h.id) || { children: [] }).children, seen = new Set(), bodies = new Set(w.l.filter(a => a.what === 'body').map(a => a.k));
      const here = m => { const o = tagOf(m); if (!o) return false; if (inks) { const [u, d, , b] = m.userData.id.split(' '); return (/^text/.test(o.what) && o.k === 'bins' || o.what === 'words') && (!w.bin || u === 'bin' && Number(d) === w.bin[0] && Number(b) === w.bin[1]); } return set.has(keyOf(o)) || bodies.has(o.k); };
      if (w.l.length && n.lost.length === w.l.length) name = `${called(brush)} would not show here`; else { for (const m of M) { const o = tagOf(m), t = m.material; if (!o || seen.has(t)) continue; const c = inks ? here(m) ? brush : '' : Paint.filament(n.paint, o.k, o.what, I.bed); if (!c || c === has(I.paint, o, I.bed)) continue; seen.add(t); worn.push([t, t.color.clone()]); t.color.set(F(c).hex).convertSRGBToLinear(); } see = (m, id) => id === h.id && here(m) ? 1 : 0; }
    }
    tagged.replaceChildren(dot(brush), make('span', '', name)); tagged.classList.toggle('no', !see); tagged.hidden = false; Stage.choose(see); G.draw();
  }
  const R = $('stage').getBoundingClientRect(), a = tagged.offsetWidth, X = x - R.left, Y = y - R.top; tagged.style.transform = `translate(${Math.max(6, X + 30 + a > R.width - 6 ? X - a - 12 : X + 30)}px,${Math.max(6, Math.min(R.height - 40, Y + 18))}px)`;
}
canvas.addEventListener('pointerleave', () => { if (on) bare(); }); canvas.addEventListener('pointerdown', () => { if (on) bare(); });
// a finger does not hover: for a moment there is a line round the parts one can tap
function show() { bare(); clearTimeout(flash); const s = soft(brush); Stage.choose(m => { const o = tagOf(m); if (!o) return 0; const p = Paint.piece(o.k); if (s) return p.g === 'feet' ? 1 : 0; return p.of === 'drawer_face' ? 1 + p.n % 2 : ['carry_handle', 'handles'].includes(p.g) ? 1 : 0; }); flash = setTimeout(() => { flash = 0; if (!worn1) Stage.choose(null); }, 1500); }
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
function swap(from, to, both, ids) {
  const got = id => uses(info(id)).has(from), list1 = ids || (got(active()) ? [active()] : cabs().filter(got)), put = c => c === from ? to : both && c === to ? from : c; let lost = 0; asked = null; if (brush === from) brush = to; seq = seq.map(put).filter((c, i, l) => both || l.indexOf(c) === i); extra = extra.filter(c => c !== from && c !== to);
  const done = change(list1, I => { const w = new Map(); for (const a of I.atoms) if (!/^text:|^words$/.test(a.what)) { const c = has(I.paint, a, I.bed), v = put(c); if (v !== c) w.set(keyOf(a), v); } const n = solve(I, w), set = inks(I, c => c ? put(c) : ''); lost += n.lost.length; return { paint: n.paint, ...(set ? { set } : {}) }; });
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
const box = make('section'), pill = make('div'), go = button('', undefined, () => open()), top = make('div', 'pal-top'), rows = make('div', 'pal-box'), worded = make('p', 'pal-on'), late = make('div'), title = make('h3', 'pal-title'), parts = make('div', 'pal-parts'), foot = make('p', 'pal-foot'), more = make('details', 'pal-more'), own = make('label', 'bool');
box.id = 'palette'; box.hidden = true; box.setAttribute('aria-label', 'Colors'); pill.id = 'palpill'; pill.hidden = true; pill.setAttribute('role', 'status'); go.id = 'colorsgo'; parts.id = 'palparts';
{ const h = make('h2', '', 'Colors'), done = button('primary', 'Done', () => shutAll()); h.id = 'h-palette'; h.tabIndex = -1; done.id = 'paldone'; top.append(h, make('span', 'pal-at'), done); const T = $('themes'), i = make('input'), t = make('span'); T.className = 'pal-ideas'; T.replaceChildren(); T.setAttribute('role', 'group'); i.type = 'checkbox'; i.id = 'palmine'; i.addEventListener('change', () => { only = i.checked; const x = trying; if (x) { trying = null; attempt(x); } draw(); }); t.append(make('span', 't', 'Only with my spools'), make('span', 'note')); own.append(t, i); }
const hi = make('h3', '', 'Ideas for your cabinet'); hi.id = 'h-ideas'; $('themes').setAttribute('aria-labelledby', 'h-ideas');
const need = make('details', 'pal-more'); need.id = 'palshop'; need.append(make('summary', '', 'You need these filaments'), $('shop1'), $('jointnote')); more.id = 'palevery'; more.append(make('summary', '', 'Every single part'), ...['swatches', 'cwarn', 'swapnote', 'frontsbox', 'g-pieces'].map($)); title.innerHTML = `${BRUSH}<span>Paint box</span>`; rows.setAttribute('role', 'group'); rows.setAttribute('aria-label', 'Paint box'); worded.setAttribute('aria-live', 'polite'); box.append(top, title, rows, worded, late, parts, hi, $('themes'), own, foot, need, more);
$('panes').before(box); $('stage').append(pill, tagged);
// on a phone the box is one row to push sideways: it fades out where there is more of it
function sides() { const s = rows.classList.contains('strip'); rows.classList.toggle('before', s && rows.scrollLeft > 4); rows.classList.toggle('after', s && rows.scrollLeft + rows.clientWidth < rows.scrollWidth - 4); }
rows.addEventListener('scroll', sides, { passive: true }); new ResizeObserver(sides).observe(rows); $('fit').before(go);
let drawn = '', dots1 = '';
function draw() {
  if (!Project.now) return; const id = active(), I = info(id), U = all(), codes = U.map(u => u.c);
  { const d = codes.slice(0, 4), key = d.join(); if (key !== dots1) { dots1 = key; const s = make('span', 'dots'); s.append(...d.map(dot)); go.replaceChildren(s, make('span', '', 'Colors')); } } document.body.classList.toggle('palette-on', on); box.hidden = !on; pill.hidden = !on; if (window.Stage) Stage.plain(on); if (!on) { drawn = ''; return; }
  extra = extra.filter(c => !codes.includes(c)); if (brush && !codes.includes(brush) && !extra.includes(brush)) extra.push(brush); const now = [...U, ...extra.map(c => ({ c, words: ['not used yet'], here: true, idle: true }))]; seq = [...seq, ...now.map(u => u.c).filter(c => !seq.includes(c))];      /* (a color keeps its place, also when Undo takes it away and brings it back) */ 
  if (asked && (!codes.includes(asked.from) || !codes.includes(asked.to))) asked = null; const s = small.matches, spent = codes.length, key = J([finger, now, seq, brush, asked, trying && trying[0], s, only, spools(), spent, id, I.L.length, I.paint, I.bed, many() && Project.call(id), I.atoms.length]); if (key === drawn) return; drawn = key;
  const f = document.activeElement, foc = f && box.contains(f) && f.dataset.f, side = rows.scrollLeft;
  top.querySelector('.pal-at').textContent = many() ? Project.call(id) : ''; const press = finger ? 'Tap' : 'Click'; rows.classList.toggle('strip', s);
  let q = null; if (asked) { const { from, to } = asked, d = make('div'); q = make('div', 'pal-ask', `${F(to).name} is there already.`); d.append(button('primary', 'Swap the two', () => swap(from, to, true)), button('', `Make both ${F(to).name}`, () => swap(from, to, false))); q.append(d); }
  const on1 = c => { const u = now.find(u => u.c === c); worded.classList.toggle('one', c !== brush); worded.replaceChildren(...(u ? [make('b', '', called(c)), u.idle ? ' is not used yet.' : ` is on: ${u.words.join(', ')}.`] : [`Pick a color, then ${press.toLowerCase()} parts.`])); };      // (one line while the mouse only looks, so nothing under it moves)
  rows.replaceChildren(...seq.flatMap(c => {
    const u = now.find(u => u.c === c); if (!u) return []; const b = button('pal-blob', undefined, () => { end(false); asked = null; brush = brush === c ? '' : c; UI.tell(''); draw(); reveal(); if (finger && brush) show(); }), i = make('i'); b.dataset.c = c; b.dataset.f = 'c' + c; b.dataset.on = cap(u.words.join(', ')); i.style.setProperty('--c', F(c).hex); if (brush === c) i.innerHTML = BRUSH; b.append(i, make('span', '', called(c))); b.setAttribute('aria-pressed', String(brush === c)); b.setAttribute('aria-label', `${called(c)}, ${u.idle ? 'not used yet' : 'on ' + u.words.join(', ')}`);
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { on1(c); if (!u.idle) lights(wearing(c)); } }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { on1(brush); lights(null); } }); return [b];
  }), (() => { const b = button('pal-blob pal-add', undefined, () => picker('Another color', '', '', v => { shut(); end(false); if (!codes.includes(v) && !extra.includes(v)) extra.push(v); brush = v; draw(); reveal(); if (finger) show(); })); b.id = 'pal-x'; b.dataset.f = 'add'; b.append(make('i', '', '+'), make('span', '', 'New color')); return b; })()); rows.scrollLeft = side; sides(); worded.style.minHeight = ''; on1(brush); if (brush) worded.style.minHeight = worded.offsetHeight + 'px'; late.replaceChildren(...(q ? [q] : []));
  // what is too small to hit in the picture, hidden, or for all of a kind
  const K = (brush && soft(brush) ? [kind('feet')] : [...(I.L.length > 1 ? [ALL] : []), ...KINDS.filter(k => !(brush && k.key === 'feet') && !(k.key === 'fronts' && I.L.length > 1))]).filter(k => atomsOf(I, k).length); parts.hidden = !K.length;
  parts.replaceChildren(make('h3', '', 'Parts by name'), make('p', 'pal-hint', brush ? `${press} one to paint it ${called(brush)}.` : `${press} one to choose its color.`), ...(K.length ? [(() => { const d = make('div', 'pal-kinds'); d.append(...K.map(k => { const l = [...new Set(atomsOf(I, k).map(a => has(I.paint, a, I.bed)))], word = cap(k.key === 'fronts' ? 'drawer front' : k.key === 'inside' ? 'inside of drawers' : k.name), b = button('', undefined, () => { if (brush) giveKind(k, brush); else { end(false); picker(word, k.key === 'feet' ? 'feet' : '', l.length === 1 ? l[0] : '', v => { shut(); giveKind(k, v); }, 'pal-k-' + k.key); } }), x = make('span', 'dots'); b.dataset.f = 'k' + k.key; b.dataset.k = k.key; x.append(...l.slice(0, 3).map(dot)); b.append(x, make('span', '', word)); b.setAttribute('aria-pressed', String(l.length === 1 && l[0] === brush)); { b.id = 'pal-k-' + k.key; const A = new Set(atomsOf(I, k).map(keyOf)); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') lights((m, i) => { const o = tagOf(m); return o && i === id && A.has(keyOf(o)) ? 1 : 0; }); }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') lights(null); }); } return b; })); return d; })()] : []), ...(brush && codes.includes(brush) ? [(() => { const c = brush, b = button('ch', undefined, () => recolor(c)); b.dataset.f = 'change'; b.append(dot(c), make('span', '', `Change ${called(c)} everywhere`)); return b; })()] : []));
  const T = I.L.length ? IDEAS.filter(x => I.L.length >= (x[2] || 1)) : []; hi.hidden = $('themes').hidden = !T.length; hi.textContent = many() ? `Ideas for ${Project.call(id)}` : 'Ideas for your cabinet'; $('themes').replaceChildren(...T.map(x => { const b = button('pal-idea', undefined, () => attempt(x)); b.dataset.f = 'i' + x[0]; b.append(mini(paintOf(x, I), I), make('span', '', x[0])); b.setAttribute('aria-pressed', String(!!trying && trying[0] === x[0])); return b; }));
  const m = spools().length; own.hidden = !m || !T.length; if (!m) only = false; $('palmine').checked = only; own.querySelector('.note').textContent = `${m} ${m === 1 ? 'spool' : 'spools'} on this device`; foot.textContent = `${spent} ${spent === 1 ? 'spool' : 'spools'}${many() ? ' for the whole project' : ''}.${spent > 2 ? ' Fewer colors print faster.' : ''}`;
  if (trying) pill.replaceChildren(make('span', '', `Trying ${trying[0]}`), button('', 'Back', () => end(false)), button('primary', 'Keep', () => end(true)));
  else if (brush) { const c = brush, b = button('', 'Put it down', () => { brush = ''; draw(); }), t = make('span', 'pal-do', `${press} what should be `); b.id = 'palstop'; b.setAttribute('aria-label', `Put ${called(c)} down`); t.append(make('b', '', called(c))); pill.replaceChildren(dot(c), t, b); }
  else { const a = make('i', 'pal-to'); a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s && innerHeight > innerWidth ? 'M12 4v16M6 14l6 6 6-6' : 'M4 12h16M14 6l6 6-6 6'}"/></svg>`; pill.replaceChildren(make('span', '', 'Pick a color'), a); }
  pill.classList.toggle('ask', !brush && !trying); if (!brush || trying) { bare(); if (flash) { clearTimeout(flash); flash = 0; Stage.choose(null); } }
  if (foc) { const e = [...box.querySelectorAll('[data-f]')].find(e => e.dataset.f === foc); if (e) e.focus({ preventScroll: true }); }
}
const reveal = () => { const b = rows.querySelector('[aria-pressed=true]'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' }); };
function open() { if (!Project.now) return false; if (!on) { if (UI.tab !== 'Item') { quiet = true; UI.show('Item'); quiet = false; } on = true; seq = []; extra = []; brush = ''; only = false; UI.tell(''); canvas.style.cursor = ''; Stage.hover(null); if (window.Sidebar) Sidebar.close(); draw(); box.scrollTop = 0; UI.focusOn($('h-palette')); } return true; }
function shutAll(stay) { if (!on) return; end(false); on = false; brush = ''; asked = null; bare(); clearTimeout(flash); Stage.choose(null); canvas.style.cursor = ''; draw(); if (!stay) UI.focusOn(go); }

// Escape: first the color goes down, then the colors close
addEventListener('keydown', e => { if (e.key !== 'Escape' || !on || document.querySelector('dialog[open]') || !$('wsmenu').hidden || html.classList.contains('intro-on')) return; e.preventDefault(); e.stopImmediatePropagation(); if (trying) end(false); else if (asked) { asked = null; draw(); } else if (brush) { brush = ''; draw(); } else shutAll(); }, true);
// another thing in the list, or another page: the colors close
$('tree').addEventListener('click', () => shutAll(true), true); small.addEventListener('change', draw);
{ const c = G.on.changed; G.on.changed = () => { if (trying && !mine) { trying = null; delete G.hooks.trial; G.repaint(); } c(); draw(); }; const s = G.on.shown; G.on.shown = () => { s(); draw(); }; const t = G.on.tab; G.on.tab = n => { t(n); if (!quiet && n !== 'Item') shutAll(true); }; }
Project.on(() => draw());
window.Palette = { meant: (h, f) => { const w = meant(h, f); return w && { name: w.name, no: !!w.no, atoms: (w.l || []).map(keyOf) }; }, open, close: () => shutAll(true), tap, over, get on() { return on; }, get brush() { return brush; }, get trying() { return trying && trying[0]; }, solve, info, uses: id => [...uses(info(id || active()))] };
draw();
}
