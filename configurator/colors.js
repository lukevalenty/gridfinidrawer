// The Colors tab: color sets, a filament for every kind of part, for all text and for single pieces, the picker, and the shopping list.
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text) => { const b = make('button', cls, text); b.type = 'button'; return b; };
const bed = () => G.state.bed;
function dot(f) {
  const see = f.alpha < 1 || f.finish === 'clear', d = make('span', 'dot' + (see ? ' see' : ''));
  if (f.finish === 'silk' || f.finish === 'matte') d.classList.add(f.finish);
  d.style.setProperty('--c', see ? f.hex + Math.round((f.alpha < 1 ? f.alpha : 0.7) * 255).toString(16).padStart(2, '0') : f.hex);
  return d;
}
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

// ---- color sets: real filaments of one type each, so they are easy to buy. Text is black or white, whichever shows better.
const SETS = [
  ['Classic', {}],
  ['Candy', { cabinet: '10100', drawer: '10204', carry_handle: '10605', lock_bar: '10605', lock_portal: '10400', slider: '10203', label: '10100' }],
  ['Ocean', { cabinet: '10601', drawer: '10605', carry_handle: '10402', lock_bar: '10402', lock_portal: '10100', slider: '10104', label: '10100' }],
  ['Forest', { cabinet: '10802', drawer: '10502', carry_handle: '10402', lock_bar: '10402', lock_portal: '10800', slider: '10201', label: '10201' }],
  ['Lava', { cabinet: '10101', drawer: '10200', carry_handle: '10300', lock_bar: '10300', lock_portal: '10402', slider: '10104', label: '10400' }],
  ['Soft', { cabinet: '11601', drawer: '11201', carry_handle: '11700', lock_bar: '11700', lock_portal: '11400', slider: '11100', label: '11100', ch_dowel: '11102', joining: '11401' }],
];
const clear = code => { const f = Filaments.get(code), w = Paint.contrast(f.hex, '#ffffff') >= Paint.contrast(f.hex, '#000000') ? '#ffffff' : '#000000'; return Filaments.colorsOf(f.type).find(c => c.hex === w).code; };
function setPaint([, body]) {
  if (Filaments.other(bed())) body = Object.fromEntries(Object.entries(body).map(([k, c]) => [k, Filaments.start(c, bed())]));
  const text = {}, feet = G.state.paint.body.feet;
  if (Object.keys(body).length) for (const g of Paint.GROUPS) if (g.t !== false) text[g.k] = Filaments.other(bed()) ? Paint.plainText(body[g.k] || Filaments.start(g.body, bed()), bed()) : clear(body[g.k] || g.body);
  return { body: { ...body, ...(feet ? { feet } : {}) }, text, use: {}, piece: {} };
}
// ---- one swatch per choice. scope: 'group' (a kind of part), 'all' (all text, all symbols) or 'piece'; what: 'body', 'text' or 'use' (symbols)
// ('bin': the words on one bin alone. It says itself where its color is kept: get, set. bins_ui.js)
const own = c => c.get ? c.get() : c.scope === 'all' ? G.slot('group', 'all', c.what) : G.slot(c.scope, c.k, c.what);
const onto = k => { const q = G.shownPieces().get(k); return q && !q.body && q.on; };      // (words on bins that are part of a drawer: which piece they are on)
const now = c => c.look ? c.get() || Filaments.start(Paint.group('drawer').body, bed()) : c.get ? Paint.filament(G.state.paint, 'bins', own(c) ? 'text:' + own(c) : 'text', bed()) : c.k === 'bins' && c.what === 'text' && (c.on || onto('bins')) ? Paint.filament(G.state.paint, c.on || onto('bins'), 'words', bed()) : c.scope === 'all' ? own(c) || G.state.paint.text.all || Filaments.start(Paint.TEXT, bed()) : c.scope === 'piece' ? Paint.filament(G.state.paint, c.k, c.what, bed()) : Paint.groupFilament(G.state.paint, c.k, c.what, bed());
const word = c => c.scope === 'piece' && Paint.piece(c.k).of === 'drawer_face' ? 'part name' : 'text';      // (what stands on a drawer front)
const slotOf = c => c.scope === 'all' ? ['group', 'all', c.what] : [c.scope, c.k, c.what];
let shown = [];                          // [{b: button, c: choice}]
function swatch(c) {
  const b = button('sw');
  b.id = `c-${c.scope}-${c.k}-${c.what}`; b.addEventListener('click', () => pick(c));
  shown.push({ b, c });
  return b;
}
// ---- a filament for all of a kind is for ALL of them. The ones that had their own take it too: whoever says "drawers: red" sees red drawers (they used to keep theirs, without a word)
// The words on labels and bins have a color of their own beside the one for all part names
const APART = ['label', 'bins'], under = (scope, k, what) => p => scope === 'piece' ? p.of === k : k === 'all' ? what === 'use' || !APART.includes(p.g) : p.g === k || k === 'drawer' && what === 'body' && p.g === 'one', had = (p, what) => ((G.state.paint.piece || {})[Paint.keep(p.k)] || {})[what];
// one choice. The color that a part has anyway is not kept: Undo would take back something nobody can see
function put(scope, k, what, v) { G.slot(scope, k, what, null); if (v && !(what === 'body' && !(scope === 'group' && Paint.group(k).like) && (scope === 'piece' ? Paint.filament : Paint.groupFilament)(G.state.paint, k, what, bed()) === v)) G.slot(scope, k, what, v); }
function whole(c, v) {
  const [scope, k, what] = slotOf(c), P = G.state.paint; let n = 0;
  for (const p of Paint.PIECES.filter(under(scope, k, what))) if (had(p, what)) { if (had(p, what) !== v) n++; G.slot('piece', p.k, what, null); }
  if (k === 'all') for (const g of Paint.GROUPS) if ((what === 'use' || !APART.includes(g.k)) && (P[what] || {})[g.k]) { if (P[what][g.k] !== v) n++; G.slot('group', g.k, what, null); }
  put(scope, k, what, v); if (k === 'bins' && BinsUI.same(what === 'text' ? 'ink' : 'color')) n++;
  return n;
}
// the pieces in the picture that a choice is for
function covers(c) {
  if (c.each) return c.each.map(x => x.k); if (c.get) return []; const seen = G.shownPieces(), [scope, k, what] = slotOf(c), kids = p => [...seen.keys()].some(k => Paint.piece(k).of === p.k);
  const l = Paint.PIECES.filter(p => seen.has(p.k) && seen.get(p.k)[what] && !kids(p) && under(scope, k, what)(p)).map(p => p.k); return l.length || scope !== 'piece' ? l : [k];
}
// more than one filament where one choice is for all: [codes], else null. (Text that is black here and white there because of what it is on counts as one)
function mixed(c) {
  if (c.k === 'bins' && c.what === 'text' && !c.get) { const s = [...new Set(BinsUI.ownInks().map(x => x || now(c)))]; return s.length > 1 || s.length && s[0] !== now(c) ? s : null; }
  if (c.k === 'bins' && c.what === 'body' && !c.get) { const s = [...new Set(BinsUI.ownColors().map(x => Paint.filament(G.state.paint, 'bins', x ? 'body<' + x : 'body', bed())))]; return s.length > 1 || s.length && s[0] !== now(c) ? s : null; }
  const l = covers(c); if (l.length < 2) return null; const [, k, what] = slotOf(c); if (!l.some(x => had(Paint.piece(x), what) || Paint.piece(x).of && had({ k: Paint.piece(x).of }, what) || k === 'all' && ((G.state.paint[what] || {})[Paint.piece(x).g]))) return null;
  const s = [...new Set(l.map(x => Paint.filament(G.state.paint, x, what, bed())))]; return s.length > 1 ? s : null;
}
// what a choice is for, at the beginning of a sentence. n: how many had another color
function scopeOf(c, n = 1) {
  const [scope, k, what] = slotOf(c), D = G.value('num_drawers'), ON = { cabinet: 'the cabinet', drawer: 'all drawers', slider: 'all sliders', lock_bar: 'the lock' };
  if (k === 'drawer' && what === 'body') return D > 1 ? `All ${D} drawers are` : n ? 'The whole drawer is' : ''; if (k === 'label') return D < 2 ? '' : what === 'text' ? 'The words on all labels are' : 'All labels are'; if (!n) return '';
  if (k === 'all') return what === 'use' ? 'All symbols are' : 'All part names are'; if (k === 'bins') return what === 'text' ? 'The words on all bins are' : 'All bins are'; if (k === 'drawer_face') return what === 'body' ? 'All drawer fronts are' : 'The part names on all fronts are';
  if (scope === 'piece') return ''; return what === 'body' ? k === 'slider' ? 'All sliders are' : k === 'cabinet' ? 'The whole cabinet is' : '' : `The ${what === 'use' ? 'symbols' : 'part names'} on ${ON[k] || Paint.group(k).name.toLowerCase()} are`;
}
const said = (c, n) => { const s = scopeOf(c, n); return s && `${s} ${Filaments.get(now(c)).name} now.`; };
// for other places of the page: one filament for all of a kind, with the words for it and Undo beside them
function give(c, v) { const n = whole(c, v); after(); const t = said(c, n); if (t) UI.tell(t, true); }
function row(scope, k, name, text, body = true) {
  const r = make('div', 'crow'), h = make('span', '', name), cell = x => { const s = make('span'); s.setAttribute('role', 'cell'); s.append(x); return s; };
  r.setAttribute('role', 'row'); r.id = `r-${scope}-${k}`; h.setAttribute('role', 'rowheader');
  r.append(h, cell(body ? swatch({ scope, k, what: 'body', name }) : make('span', 'none', '–')), cell(text ? swatch({ scope, k, what: 'text', name }) : make('span', 'none', '–')));
  return r;
}
// a row with symbols only: what they are and their color
function useRow(scope, k, name) {
  const r = make('div', 'crow cuse'); r.id = `r-use-${scope}-${k}`;
  r.append(make('span', '', name), swatch({ scope, k, what: 'use', name })); return r;
}
function lead(what, name, note) {        // the color a kind of marking starts with
  const r = make('div', 'crow call'), t = make('span', '', name); t.id = 'n-' + what;
  t.append(make('br'), make('span', 'note', note)); r.append(t, swatch({ scope: 'all', k: 'all', what, name })); return r;
}
function head(part = 'Part', text = 'Text') { const r = make('div', 'crow chead'); r.setAttribute('role', 'row'); for (const t of ['', part, text]) { const s = make('span', '', t); s.setAttribute('role', 'columnheader'); r.append(s); } return r; }
let key = '';
function build() {
  const seen = G.shownPieces(), n = G.value('num_drawers');
  const k = JSON.stringify([[...seen], n, G.labelWords(), G.value('label_holder')]);
  if (k === key) { sync(); return; }
  key = k; shown = [];
  const has = g => Paint.PIECES.filter(p => p.g === g.k && !p.of && seen.has(p.k)), text = L => L.some(p => (seen.get(p.k) || {}).text);
  const groups = Paint.GROUPS.filter(g => g.k !== 'one' && has(g).length), foc = document.activeElement && document.activeElement.id;
  $('swatches').replaceChildren(); $('fronts').replaceChildren(head('Front', 'Part name')); $('pieces').replaceChildren(head());
  const texts = groups.flatMap(has).filter(p => (seen.get(p.k) || {}).text), names = texts.some(p => p.k !== 'labels'), words = texts.some(p => p.k === 'labels');
  if (names) $('swatches').append(lead('text', 'Part names', words ? 'For the drawer labels too, unless you pick another below.' : 'Unless you pick another below.'));
  const table = make('div'); table.setAttribute('role', 'table'); table.setAttribute('aria-label', 'Colors of the parts');
  table.append(head(), ...groups.map(g => row('group', g.k, g.k === 'pull' && !groups.some(x => x.k === 'handles') ? 'Drawer handles' : g.name, text(has(g)), has(g).some(p => (seen.get(p.k) || {}).body)))); $('swatches').append(table);
  const marked = [['slider', 'Slider levers'], ['drawer', 'Drawer levers'], ['cabinet', 'Lock symbols'], ['lock_bar', 'Lock symbols']].filter(([g]) => Paint.PIECES.some(p => p.g === g && (seen.get(p.k) || {}).use));
  if (marked.length) $('swatches').append(lead('use', $('h-useink').textContent, names ? 'For everyday use. Same as the part names until you pick a color.' : 'Unless you pick another below.'), ...(marked.length > 1 ? marked.map(([g, n]) => useRow('group', g, n)) : []));
  const fronts = n > 1 ? Paint.PIECES.filter(p => p.of === 'drawer_face' && p.n < n && seen.has(p.k)).reverse() : [];      // the top drawer first, as in the cabinet
  $('fronts').append(...fronts.map(p => row('piece', p.k, G.drawerName(p.n), !!seen.get(p.k).text))); $('frontsbox').hidden = !fronts.length;
  const inside = fronts.some(p => seen.get(p.k).text); $('fronts').classList.toggle('bare', !inside);
  $('frontsnote').textContent = [inside ? 'The part name is on the inside of the front.' : '', words ? 'The labels have their color above, under Drawer labels.' : ''].filter(Boolean).join(' ');
  const single = Paint.PIECES.filter(p => seen.has(p.k) && !p.of && (p.g === 'one' || has(Paint.group(p.g)).length > 1));
  $('pieces').append(...single.map(p => row('piece', p.k, p.k === 'drawer_face' ? 'All Drawer Fronts' : p.name, !!seen.get(p.k).text)), ...single.filter(p => seen.get(p.k).use && p.g === 'slider').map(p => useRow('piece', p.k, `${p.name}, lever`))); $('g-pieces').hidden = !single.length;
  sync();
  if (foc && /^c-/.test(foc) && $(foc)) $(foc).focus();
}
function sync() {
  for (const { b, c } of shown) {
    const f = Filaments.get(now(c)), m = mixed(c), code = m ? m.join() : f.code, F = m && m.map(x => Filaments.get(x));
    if (b.dataset.code !== code) { b.dataset.code = code; if (m) { const d = make('span', 'dots'); d.append(...F.slice(0, 3).map(dot)); b.replaceChildren(d, make('span', '', F.length > 3 ? `${F.length} colors` : 'Mixed')); } else b.replaceChildren(dot(f), make('span', '', f.name)); }
    b.setAttribute('aria-label', `${c.name}, ${{ text: word(c), use: 'symbols', body: 'part' }[c.what]}: ${m ? list(F.map(x => x.label)) : f.label}. Change`);
  }
  
  // a text color that was picked but cannot be used somewhere
  const seen = G.shownPieces(), P = G.state.paint, off = new Set();
  for (const [k, q] of seen) for (const w of ['text', 'use']) {
    if (!q[w] || Paint.EACH.includes(k) && [...seen.keys()].some(x => Paint.piece(x).of === k)) continue;
    const p = Paint.piece(k), of = x => (P.piece[k] || {})[x] || (p.of && (P.piece[p.of] || {})[x]), U = P.use || {}, want = (w === 'use' && (of(w) || U[p.g] || U.all)) || of('text') || P.text[p.g] || P.text.all;
    if (want && want !== Paint.filament(P, k, w, bed()) && Filaments.has(bed(), Filaments.get(want).type)) off.add(Paint.group(p.g).name);
  }
  $('cwarn').textContent = off.size ? `The color you picked for text or symbols would not stick or not show on: ${list([...off])}. Black or white is used there.` : '';
  const sw = Paint.swapped(P, bed()).map(([a, b]) => `${Filaments.get(b).label} instead of ${Filaments.get(a).label}`);
  $('swapnote').textContent = $('swapnote2').textContent = sw.length ? `Bambu Studio has no settings for some of your filaments on this printer. The file uses ${list(sw)}.` : '';
  shop();
  if ($('picker').open) fill();
}
// ---- the shopping list
// (with a theme on, the exact shapes of its colors take a second or more, and the list is seldom in sight: then it is made when it comes in sight, piece by piece, and is pale until it is ready. themes_tune.js: exactly)
let owed = 0; const LISTS = ['shop1', 'shop2'], inSight = () => LISTS.some(id => { const e = $(id); return e.checkVisibility ? e.checkVisibility() : e.offsetParent !== null; });
function shop() {
  const P = G.state.paint, me = ++owed, pale = v => { for (const id of LISTS) $(id).style.opacity = v ? 0.45 : ''; }; if (!P.theme || !window.Tune) { owed = 0; pale(false); made(); return; } pale(true); if (!inSight()) return;
  Tune.exactly(P, () => me === owed && G.state.paint === P && inSight()).then(v => { if (me !== owed || !v) return; owed = 0; pale(false); made(); });
}
new IntersectionObserver(l => { if (owed && l.some(e => e.isIntersecting)) shop(); }).observe($('shop1')); new IntersectionObserver(l => { if (owed && l.some(e => e.isIntersecting)) shop(); }).observe($('shop2')); document.addEventListener('toggle', () => { if (owed) shop(); }, true);
function made() {
  for (const [id, plan] of [['shop1', G.planAll()], ['shop2', G.planNow()]]) {
    const f = G.filaments(plan);
    $(id).replaceChildren(...f.map(x => { const li = make('li'), t = make('span', '', x.label + ' '); t.append(make('small', '', x.brand === undefined ? x.code : x.sku)); li.append(dot(x), t); return li; }));
    if (id === 'shop1') $('jointnote').textContent = (f.every(x => x.brand === undefined) ? 'The number is Bambu Lab’s product code.' : f.some(x => x.brand === undefined || x.sku) ? 'The number is the maker’s product code.' : 'Any brand works. The color on the spool may differ a little from the screen.') + (f.some(x => x.family !== 'PLA' && x.family !== 'TPU') ? ' The joints were tested in PLA. Print a small test first.' : '');
  }
}

// ---- the picker
let cur = null, type = '', opener = '', maker = '', hue = '';
function families(c) {                   // what text may be made of: what the parts it is on are made of
  const seen = G.shownPieces(), on = c.on ? [c.on] : c.get || c.scope === 'group' && c.k === 'bins' ? [onto('bins') || 'bins'] : c.scope === 'piece' ? [c.k] : [...seen].filter(([k, q]) => q[c.what] && (c.scope === 'all' || Paint.piece(k).g === c.k)).map(([k]) => k);
  return [...new Set((on.length ? on : ['cabinet_top']).map(k => Filaments.get(Paint.filament(G.state.paint, k, 'body', bed())).family))];
}
// ---- color first: a dozen kinds of colors, then the maker, then the line. Or typed
const HUES = [['White', '#ffffff'], ['Gray', '#9a9da1'], ['Black', '#111111'], ['Red', '#d32f2f'], ['Orange', '#f57c1f'], ['Yellow', '#f7cf2e'], ['Green', '#35a04a'], ['Teal', '#1fa7a0'], ['Blue', '#2563c9'], ['Purple', '#7b46b8'], ['Pink', '#f08cb4'], ['Brown', '#7a4a2b'], ['Beige', '#e6d3ae']];
function hueOf(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), hi = Math.max(r, g, b), lo = Math.min(r, g, b), c = hi - lo, l = (hi + lo) / 2;
  if (c < 26 || c < 0.16 * hi) return l > 222 ? 'White' : l < 52 ? 'Black' : 'Gray'; if (hi < 48) return 'Black';
  const h = (hi === r ? ((g - b) / c + 6) % 6 : hi === g ? (b - r) / c + 2 : (r - g) / c + 4) * 60;
  if (h >= 14 && h < 66 && l > 165 && c < 105) return 'Beige'; if ((h < 48 || h >= 350) && hi < 165 && h >= 12 || h < 48 && h >= 14 && c < 0.55 * hi) return 'Brown';
  if (h < 14 || h >= 345) return l > 165 || h >= 345 && l > 140 ? 'Pink' : 'Red'; return h < 40 ? 'Orange' : h < 68 ? 'Yellow' : h < 160 ? 'Green' : h < 195 ? 'Teal' : h < 252 ? 'Blue' : h < 292 ? 'Purple' : 'Pink';
}
const isBambu = t => t.maker === undefined, makerOf = id => { const t = Filaments.type(id); return isBambu(t) ? 'bambu' : t.maker === 'my' ? Filaments.home(bed()) : t.maker; };
const linesOf = m => m === 'bambu' ? Filaments.TYPES : Filaments.LINES.filter(t => m === 'all' || t.maker === m);
const MAKERS = [['bambu', 'Bambu Lab'], ...Filaments.MAKERS.map(m => [m.id, m.b]).sort((a, b) => a[1].localeCompare(b[1])), ['any', 'Any brand']];
function allowed(c) {
  const feet = c.k === 'feet', fams = c.what !== 'body' ? families(c) : null;
  return t => (t.family === 'TPU') === feet && (!fams || fams.includes(t.family));
}
const typesOf = (m, ok) => (m === 'bambu' && !Filaments.other(bed()) ? Filaments.typesFor(bed(), cur.k === 'feet') : linesOf(m)).filter(ok);
const everywhere = ok => [...new Set([Filaments.home(bed()), 'bambu', ...MAKERS.map(m => m[0])])].flatMap(m => typesOf(m, ok));
let start = '', told = '', undone = false;       // the design when the picker opened, what to say when it closes, and whether its Undo was used
const changed = () => G.stamp !== start;
// Undo while the picker is open: everything that was tried in it. again: Redo
function back(again) { if (again ? !undone || !G.canRedo : !changed()) return; undone = !again; told = ''; if (again) G.redo(); else G.undo(); if ($('picker').open) fill(); }
function pick(c) {
  if (!$('picker').open) { G.within('colors'); start = G.stamp; told = ''; undone = false; }
  cur = c; type = Filaments.get(now(c)).type; maker = makerOf(type); hue = ''; $('pk-q').value = ''; asked(false); opener = c.id || `c-${c.scope}-${c.k}-${c.what}`;
  $('pk-more').open = false; $('pk-another').open = false;
  fill();
  if (!$('picker').open) $('picker').showModal();
  $('picker').querySelector('.dbody').scrollTop = 0;
}
// the color a dot stands for: of the kind of filament in use if it has one, else of the first kind that does. The other ones of that color are listed below it
function typical(v) {
  const ok = allowed(cur), want = HUES.find(h => h[0] === v)[1], in1 = L => L.flatMap(t => Filaments.colorsOf(t.id)).filter(x => hueOf(x.hex) === v).map(x => [Filaments.dist(x.hex, want), x]).sort((a, b) => a[0] - b[0]).map(x => x[1])[0];
  const T = maker === 'all' ? everywhere(ok) : typesOf(maker, ok); return in1(T.filter(t => t.id === type)) || T.map(t => in1([t])).find(Boolean);
}
// (each: several drawer fronts at once, workspace.js. look: a dot of a color only shows its shades; a choice closes the picker, palette.js)
const keep = v => { told = ''; undone = false; if (cur.set) cur.set(v); else { const c = cur; if (c.each) for (const x of c.each) put(...slotOf(x), v); else { const n = whole(c, v); told = said(c, n); } after(); } if (cur.then) cur.then(); if ($('picker').open) fill(); };
function take(code) { asked(false); MyPrinters.spool(code); keep(code); }
// while somebody types, a phone gives the answers the room above its keyboard (ui.css). With a color taken the picture is seen again
function asked(on) { $('picker').classList.toggle('asked', on); if (!on && document.activeElement === $('pk-q') && matchMedia('(pointer:coarse)').matches) $('pk-q').blur(); }
function fill() {
  const c = cur, feet = c.k === 'feet', text = c.what !== 'body', use = c.what === 'use', fams = text ? families(c) : null, f = Filaments.get(now(c)), on = mixed(c) ? '' : f.code, ok = allowed(c), q = $('pk-q').value.trim();
  const makers = MAKERS.filter(([m]) => typesOf(m, ok).length), home = Filaments.home(bed()); if (!makers.some(m => m[0] === maker) && maker !== 'all') maker = makers.some(m => m[0] === home) ? home : makers[0][0];
  const types = maker === 'all' ? [] : typesOf(maker, ok);
  if (types.length && !types.some(t => t.id === type)) type = types[0].id;
  const T = Filaments.type(type), foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.v : '';
  const M = mixed(c), S = c.each && !c.set ? '' : scopeOf(c); $('pk-undo').disabled = !changed();
  $('pk-title').textContent = c.k === 'drawer' && c.scope === 'group' && !text && G.value('num_drawers') > 1 ? `All ${G.value('num_drawers')} drawers` : text && !use && c.scope !== 'all' && !c.id ? `${c.name}: ${word(c)}` : c.name;
  $('pk-now').replaceChildren('Now: ', ...(M ? [make('b', '', M.length > 3 ? `${M.length} colors` : list(M.map(x => Filaments.get(x).name))), S ? `. ${/^All|all/.test(S) ? 'Your choice is for all of them.' : 'Your choice is for all of it.'}` : ''] : [make('b', '', f.label)]));
  $('pk-now').hidden = !!c.look && !c.get(); $('pk-default').hidden = !own(c) || !!c.look; $('pk-default').textContent = use && c.scope === 'all' ? 'Same as the part names again' : c.get ? 'Same as all bins again' : c.scope === 'piece' || (text && c.scope === 'group') ? 'Same as the others again' : 'Back to the first color';
  $('pk-why').textContent = text ? `${use ? 'A symbol' : 'Text'} has to stick to the part, so only ${list(fams)} is shown.` : feet ? 'The feet are soft, so only TPU is shown.' : '';
  $('pk-hues').replaceChildren(...[['', 'All'], ...HUES].map(([v, hex]) => { const b = button(v ? '' : 'all', v ? undefined : 'All'); if (v) { b.append(dot({ hex, alpha: 1, finish: 'basic' })); b.title = v; b.setAttribute('aria-label', v); } b.dataset.v = 'hue-' + v; b.setAttribute('aria-pressed', String(hue === v)); b.addEventListener('click', () => { hue = v; $('pk-q').value = ''; const n = now(cur), same = v === hueOf(Filaments.get(n).hex), many = mixed(cur), x = v && !cur.look && (same ? many && Filaments.get(n) : typical(v)); if (x) take(x.code); else fill(); }); return b; }));
  const mine = MyPrinters.spools.map(Filaments.get).filter(x => x && ok(Filaments.type(x.type))).slice(0, 8); $('pk-minebox').hidden = !mine.length || !!q;
  $('pk-mine').replaceChildren(...mine.map(x => { const b = button('spool'); b.dataset.v = 'my-' + x.code; b.append(dot(x), make('span', '', x.label)); b.setAttribute('aria-pressed', String(x.code === on)); b.addEventListener('click', () => take(x.code)); return b; }));
  const others = makers.filter(m => m[0] !== home); $('pk-maker').replaceChildren(...makers.filter(m => m[0] === home).map(([m, n]) => new Option(n, m)), new Option('All makers', 'all'), ...others.map(([m, n]) => new Option(n, m))); $('pk-maker').value = maker; $('pk-maker').parentNode.querySelector('#pk-h').hidden = $('pk-maker').hidden = !!q;
  const chip = t => { const b = button('', t.line || t.name); b.dataset.v = t.id; b.setAttribute('aria-pressed', String(t.id === type)); b.addEventListener('click', () => { type = t.id; fill(); }); return b; };
  // (the ordinary PLA of other makers first, everything else behind More types; the one in use is always to be seen)
  const front = t => isBambu(t) ? t.tier === 1 : maker === 'any' || types.length < 7 || types.indexOf(t) < 5, by = !q && !hue && maker !== 'all';
  $('pk-lines').hidden = !by; if (by) {
    $('pk-types').replaceChildren(...types.filter(front).map(chip)); $('pk-types2').replaceChildren(...types.filter(t => !front(t)).map(chip));
    $('pk-more').hidden = types.every(front); if (!front(T)) $('pk-more').open = true;
    $('pk-note').textContent = [T.note, Paint.hotend(bed(), T.id) && `On this printer it needs the ${Paint.hotend(bed(), T.id)}.`, T.family !== 'PLA' && !feet ? 'The joints were tested in PLA. Print a small test first.' : ''].filter(Boolean).join(' ');
  }
  // what is shown: a line, a kind of color of a maker, or what was typed. Lists with many lines say which one every color belongs to
  let L; const hex = /^#?([0-9a-f]{6})$/i.exec(q), MANY = 150;
  if (hex) L = everywhere(ok).flatMap(t => Filaments.colorsOf(t.id)).map(x => [Filaments.dist(x.hex, '#' + hex[1].toLowerCase()), x]).sort((a, b) => a[0] - b[0]).slice(0, 30).map(x => x[1]);
  else if (q) { const W = q.toLowerCase().replace(/grey/g, 'gray').replace(/colour/g, 'color').split(/\s+/), at = x => `${isBambu(Filaments.type(x.type)) ? 'bambu lab' : x.brand} ${x.label} ${Filaments.type(x.type).material || x.family} ${x.finish} ${x.brand === undefined ? x.code : x.sku}`.toLowerCase().replace(/grey/g, 'gray'); L = everywhere(ok).flatMap(t => Filaments.colorsOf(t.id)).filter(x => { const s = at(x), h = hueOf(x.hex).toLowerCase(); return W.every(w => s.includes(w) || h === w); }); const said = x => W.every(w => at(x).split(/[^a-z0-9]+/).includes(w)) ? 0 : 1; L = L.map((x, i) => [said(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); }
  else if (hue || maker === 'all') { const H = (HUES.find(h => h[0] === hue) || [])[1]; L = (maker === 'all' ? everywhere(ok) : types).flatMap(t => Filaments.colorsOf(t.id)).filter(x => !hue || hueOf(x.hex) === hue); if (H && maker !== 'all') L = L.map(x => [Filaments.dist(x.hex, H), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }
  else L = Filaments.colorsOf(type);
  const cut = L.length > MANY; $('pk-none').textContent = !L.length ? `Nothing found${hue && maker !== 'all' ? ` in ${hue.toLowerCase()} from this maker` : ''}. ${maker !== 'all' && hue ? 'Try All makers, or tell' : 'Tell'} the page about it under Another filament.` : cut ? `The first ${MANY} of ${L.length}. ${q ? 'Type another word' : hue ? 'Pick a maker' : 'Pick a color or a maker'} to see fewer.` : '';
  $('pk-h2').textContent = q ? 'Found' : 'Color';
  $('pk-colors').replaceChildren(...L.slice(0, MANY).map(x => {
    const b = button(''), t = make('span', '', x.name); b.dataset.v = x.code; if (!by) t.append(make('small', '', isBambu(Filaments.type(x.type)) ? `Bambu Lab ${x.typeName}` : x.typeName)); b.append(dot(x), t); b.setAttribute('aria-pressed', String(x.code === on));
    b.addEventListener('click', () => take(x.code));
    return b;
  }));
  $('pk-mat').replaceChildren(...['PLA', 'PETG', 'ABS', 'ASA', 'TPU'].filter(m => ok({ family: m === 'ASA' ? 'ABS' : m })).map(m => new Option(m, m)));
  if (foc) { const b = [...$('picker').querySelectorAll('[data-v]')].find(x => x.dataset.v === foc); if (b) b.focus(); }
}
$('pk-q').addEventListener('input', () => { hue = ''; asked(!!$('pk-q').value.trim()); fill(); }); $('pk-q').addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
$('pk-maker').addEventListener('change', () => { maker = $('pk-maker').value; fill(); });
$('pk-another').addEventListener('toggle', () => { if ($('pk-another').open) { const q = $('pk-q').value.trim(); if (q && !/^#/.test(q) && !$('pk-name').value) $('pk-name').value = q.slice(0, 40); } if ($('pk-another').open) $('pk-another').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
$('pk-form').addEventListener('submit', e => { e.preventDefault(); const code = Filaments.mine($('pk-mat').value, $('pk-hex').value, $('pk-name').value); take(code); $('pk-another').open = false; $('picker').querySelector('.dbody').scrollTop = 0; });
$('pk-default').addEventListener('click', () => { keep(null); $('pk-done').focus(); });
$('pk-done').addEventListener('click', () => $('picker').close());
$('pk-undo').addEventListener('click', () => back());
// (the page beside the picker looks as if it could be used: Undo and Redo up there do what they say, and leave the picker open while there is something of its own to take back)
$('picker').addEventListener('click', e => {
  if (e.target !== $('picker')) return; const on = id => { const r = $(id).getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  if (on('undo')) { if (changed()) { back(); return; } $('picker').close(); G.undo(); return; } if (on('redo')) { if (undone) { back(true); return; } $('picker').close(); G.redo(); return; }
  $('picker').close();
});
$('picker').addEventListener('close', () => { G.within(null); if (told && changed()) UI.tell(told, true); told = ''; const b = $(opener); if (b) (b.matches('button') ? b : b.querySelector('.quickmore') || b).focus(); });
function after() { G.repaint(); G.save(); }

// a button that shows a filament and opens the picker, for other places of the page. c: { id, scope, k, what, name } or { id, k, what, name, get, set }
function button2(c) { const f = Filaments.get(now(c)), b = button('sw'); b.id = c.id; b.append(dot(f), make('span', '', f.name)); b.setAttribute('aria-label', `${c.name}: ${f.label}. Change`); b.addEventListener('click', () => pick(c)); return b; }
window.Colors = { sets: SETS, setOf: setPaint, give, put, back, build, sync, shop, button: button2, pick, now, dot, hueOf };
}
