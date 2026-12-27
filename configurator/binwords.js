// Bins in plain words, for plain.js and the guide for AI assistants (agents.mjs):   cutlery    12 AA batteries    wrenches 8-19    bin 2x3=Keys    6 round things 30x80mm
// read() makes bins (things.js) out of them, say() words out of bins. What there is to say comes from the ready sets and their names on the page (bins.js: SHELF); MORE has other names for the same.
// Nothing here touches the page. Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Bins = node ? require('./bins.js') : root.Bins, Things = node ? require('./things.js') : root.Things;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), canon = t => String(t).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), get = (P, k) => Things.find(P, k), put = (P, k, v) => { const i = P.findIndex(x => x[0] === k); if (i >= 0) P[i] = [k, v]; else P.push([k, v]); };
// [the word in the guide, kind, ready set, other names]
const MORE = [
  ['bin', 'plain', 'One big bin', 'empty bin, box, tray, big bin'], ['bowls', 'parts', 'Four bowls', 'bowl, small parts, parts, round bin, bowls for small parts'], ['six bowls', 'parts', 'Six bowls', 'six small bowls'], ['one bowl', 'parts', 'One bowl', 'one bowl to lift out and pour'],
 
  ['screws', 'plain', 'Screws, M3 to M8', 'machine screws, bolts, assorted screws, mixed screws, metric screws'],
  ['M3 screws', 'plain', 'M3 screws by length', 'm3, m3 bolts, m3 screws by length, m3 screws nuts and washers, m3 hardware'], ['M4 screws', 'plain', 'M4 screws by length', 'm4, m4 bolts, m4 screws by length, m4 screws nuts and washers, m4 hardware'], ['M5 screws', 'plain', 'M5 screws by length', 'm5, m5 bolts, m5 screws by length, m5 screws nuts and washers, m5 hardware'], ['M6 screws', 'plain', 'M6 screws by length', 'm6, m6 bolts, m6 screws by length, m6 screws nuts and washers, m6 hardware'], ['M8 screws', 'plain', 'M8 screws by length', 'm8, m8 bolts, m8 screws by length, m8 screws nuts and washers, m8 hardware'], ['M2 screws', 'plain', 'M2 screws by length', 'm2, m2 bolts, m2 screws by length, m2 screws nuts and washers, m2 hardware'], ['M2.5 screws', 'plain', 'M2.5 screws by length', 'm2.5, m2.5 bolts, m2.5 screws by length, m2.5 screws nuts and washers, m2.5 hardware'],
  ['cutlery', 'lanes', 'Cutlery', 'silverware, flatware, forks, spoons, forks and spoons, knives and forks'], ['cooking tools', 'lanes', 'Cooking tools', 'utensils, kitchen tools, spatulas, cooking utensils'], ['scissors', 'scissors', 'Two pairs', 'shears'], ['big scissors', 'scissors', 'One big pair', 'kitchen shears'], ['small scissors', 'scissors', 'One small pair', 'nail scissors, craft scissors'],
  ['cutlery five lanes', 'lanes', 'Cutlery, five lanes', 'cutlery with teaspoons, large cutlery'], ['kitchen knives', 'knives', 'Kitchen knives', 'knives, chef knives, knife block'], ['small knives', 'knives', 'Small knives', 'paring knives'], ['steak knives', 'knives', 'Steak knives', ''],
  ['spice jars', 'rounds', 'Spice jars, lying', 'spices, jars, round spice jars'], ['square spice jars', 'rounds', 'Square spice jars, lying', ''], ['tea bags', 'upright', 'Tea bags', 'tea'],
  ['screwdrivers', 'tools', 'Screwdrivers', ''], ['small screwdrivers', 'tools', 'Small screwdrivers', 'precision screwdrivers'], ['long screwdrivers', 'tools', 'Screwdrivers with long blades', 'screwdrivers with long blades'], ['pliers', 'tools', 'Pliers', 'cutters'], ['small pliers', 'tools', 'Small pliers', 'electronics pliers, jewelry pliers'],
  ['wrenches', 'wrenches', '8 to 19 mm', 'spanners, metric wrenches, combination wrenches'], ['inch wrenches', 'wrenches', '1/4 to 3/4 inch', 'sae wrenches, imperial wrenches, inch spanners'], ['adjustable wrenches', 'wrenches', 'Adjustable, 6 to 10 inch', 'adjustable spanners'], ['ratcheting wrenches', 'wrenches', 'Ratcheting, 8 to 19 mm', 'ratchet wrenches, ratcheting spanners, ratchet spanners'], ['open-end wrenches', 'wrenches', 'Open-end, 6 to 19 mm', 'open end wrenches, open-end spanners, double open-end wrenches'],
  ['1/4 inch sockets', 'sizes', '1/4 inch, 4 to 13', 'sockets, socket set'], ['3/8 inch sockets', 'sizes', '3/8 inch, 8 to 19', ''], ['1/2 inch sockets', 'sizes', '1/2 inch, 10 to 24', ''], ['sockets with ratchet', 'sizes', '1/4 inch, with ratchet', 'sockets and ratchet, ratchet, ratchet set'], ['deep sockets', 'sizes', '3/8 inch, deep, 8 to 19', 'long sockets'], ['impact sockets', 'sizes', '1/2 inch, impact, 13 to 24', 'wheel nut sockets'], ['inch sockets', 'sizes', '1/4 drive, inch sizes', 'sae sockets, imperial sockets'], ['large inch sockets', 'sizes', '3/8 drive, inch sizes', 'big inch sockets'], ['torx sockets', 'sizes', 'Torx bit sockets, 3/8 inch', 'bit sockets, torx bit sockets'], ['hex keys', 'hexkeys', '1.5 to 8 mm', 'allen keys, hex wrenches, allen wrenches, metric hex keys, metric allen keys'], ['ball end hex keys', 'hexkeys', '1.5 to 10 mm, ball end, long', 'long hex keys, long allen keys, ball end allen keys'], ['inch hex keys', 'hexkeys', '5/64 to 5/16 inch', 'sae hex keys, inch allen keys, sae allen keys, imperial hex keys, imperial allen keys'], ['torx keys', 'hexkeys', 'Torx T10 to T40', 'torx wrenches, star keys, short torx keys'], ['long torx keys', 'hexkeys', 'Torx T10 to T40, long', ''], ['drill bits', 'drills', 'Drills 1 to 10 mm', 'drills, twist drills, metal drills'], ['half size drills', 'drills', 'Drills 1 to 10 mm, half sizes too', 'half size drill bits, drill bits half sizes'], ['inch drills', 'drills', 'Drills 1/16 to 1/2 inch', 'inch drill bits, fractional drill bits'],
  ['wood drills', 'drills', 'Wood drills 3 to 10 mm', 'wood drill bits, brad point bits'], ['spade bits', 'drills', 'Flat wood bits 12 to 32 mm', 'flat wood bits, paddle bits'], ['inch spade bits', 'drills', 'Flat wood bits 3/8 to 1 inch', 'inch flat wood bits'], ['masonry drills', 'drills', 'Masonry drills 4 to 12 mm', 'masonry drill bits, stone drills'], ['hammer drills', 'drills', 'Hammer drill bits 5 to 12 mm', 'hammer drill bits, sds bits, sds drills'], ['hex shank drills', 'drills', 'Drills with hexagon shank, 2 to 10 mm', 'hex shank drill bits'],
  ['screwdriver bits', 'rounds', 'Screwdriver bits', 'bits, driver bits'], ['pens', 'pens', 'Pens', 'pencils, ballpoints'], ['markers', 'pens', 'Markers', 'highlighters, felt pens'], ['brushes', 'pens', 'Brushes', 'paint brushes, makeup brushes'], ['a place for each color', 'pens', 'Markers, a place for each color', 'markers with names'],
  ['sticky notes', 'upright', 'Sticky notes', 'post its'], ['bank cards', 'upright', 'Bank cards', 'gift cards, business cards, credit cards'], ['playing cards', 'upright', 'Playing cards', 'cards, card decks'], ['trading cards', 'upright', 'Trading cards', 'sleeved cards, collector cards'], ['SD cards', 'upright', 'SD cards', 'memory cards'], ['microSD cards', 'upright', 'microSD cards', 'micro sd'], ['CFexpress cards', 'upright', 'CFexpress cards', 'cf cards, xqd cards'], ['CR2032 batteries', 'upright', 'CR2032 batteries', 'coin batteries, coin cells, button cells, button batteries, cr2032'], ['CR2025 batteries', 'upright', 'CR2025 batteries', 'cr2025'], ['LR44 batteries', 'upright', 'LR44 batteries', 'lr44, ag13'],
  ['tape', 'rolls', 'Clear tape', 'clear tape, sticky tape, scotch tape, sellotape, double sided tape'], ['washi tape', 'rolls', 'Washi tape', ''], ['electrical tape', 'rolls', 'Electrical tape', 'insulating tape'], ['small electrical tape', 'rolls', 'Electrical tape, small rolls', 'small insulating tape'], ['packing tape', 'rolls', 'Packing tape', 'parcel tape'], ['ribbon', 'rolls', 'Ribbon', 'gift ribbon, ribbon spools, string, twine'], ['wire spools', 'rolls', 'Wire spools', 'hook-up wire, wire, solder, solder spools'],
  ['AA batteries', 'rounds', 'AA batteries', 'batteries, aa, aa cells, double a batteries, lr6'], ['AAA batteries', 'rounds', 'AAA batteries', 'aaa, aaa cells, triple a batteries, lr03'],
  ['paint bottles', 'rounds', 'Craft paint', 'craft paint, paint, paints'], ['dropper bottles', 'rounds', 'Dropper paint', 'paint droppers, dropper paint, model paint, miniature paint'], ['paint pots', 'rounds', 'Paint pots', 'model paint pots, hobby paint pots'], ['small bottles', 'rounds', 'Small bottles, 10 ml', 'bottles, essential oils'], ['nail polish', 'rounds', 'Nail polish', ''], ['lipsticks', 'rounds', 'Lipsticks', ''], ['glue sticks', 'rounds', 'Glue sticks', ''], ['thread', 'rounds', 'Thread', 'sewing thread, spools'],
  ['plain bin', 'plain', '', ''],                                 // (as the page fills a drawer with them: nothing is said about compartments)
  ['remote', 'trace', 'TV remote', 'tv remote, remote control, remotes, tv remotes'], ['glasses', 'trace', 'Glasses', 'eyeglasses, reading glasses, sunglasses, spectacles'], ['pocket tools', 'trace', 'Pocket tools', 'multitool, multi tool, multitools, flashlight, pocket knife, pocketknife'], ['caliper', 'trace', 'Caliper', 'calipers, vernier caliper'], ['multimeter', 'trace', 'Multimeter', 'multimeters'],
  // things that have to say their size
  ['round things', 'rounds', 'Craft paint', 'round thing, cans, tubes, cylinders', 1], ['flat things', 'upright', 'Playing cards', 'flat thing, boxes, packs', 1], ['pocket', 'trace', 'One thing', 'pockets, cutout, recess', 1],
];
// (the same words in another order are the same: “batteries AA”)
const NAMES = new Map(), WORD = {}, bag = t => String(t).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => w.replace(/s$/, '')).sort().join(' '), name1 = (t, x) => { for (const c of [canon(t), canon(t).replace(/s$/, ''), bag(t)]) if (c && !NAMES.has(c)) NAMES.set(c, x); };
for (const [w, kind, set, also, sized] of MORE) { const x = { w, kind, set, sized: !!sized }; if (!sized && set) WORD[`${kind}|${set}`] = w; if (w.trim()) name1(w, x); for (const t of also.split(',')) name1(t, x); }
for (const [, l] of Bins.SHELF) for (const [kind, set, n] of l) { const x = { w: WORD[`${kind}|${set}`] || (WORD[`${kind}|${set}`] = n), kind, set }; name1(n, x); name1(set, x); }
// what the numbers of "30x80mm" are. (the rest of a kind's answers stays as in its set)
const MM = { rounds: ['d', 'high'], upright: ['wide', 'high', 'thick'], rolls: ['d', 'wide'], grooves: ['d', 'length'], pens: ['d', 'length'], tools: ['handle', 'length'], knives: ['blade', 'length'] }, MM_IS = { rounds: 'thick x high', upright: 'wide x high x thick', rolls: 'across x wide', grooves: 'thick x long', pens: 'thick x long', tools: 'handle x long', knives: 'blade x long', trace: 'wide x deep x high, or across x high for a round one' };
const DRIVES = { '1/4': '1/4 inch, 4 to 13', '3/8': '3/8 inch, 8 to 19', '1/2': '1/2 inch, 10 to 24' }, driveOf = set => Object.keys(DRIVES).find(k => DRIVES[k] === set);
const setP = (kind, set) => !set ? [] : Things.answers(kind, Bins.pairs(Bins.KINDS[kind].sets[set]));
// sizes from a to b: those of the ready set, and beyond its ends every whole one
function range(a, b, S) { const lo = Math.min(...S), hi = Math.max(...S), l = new Set([a, b, ...S.filter(x => x >= a && x <= b)]); for (let x = Math.ceil(a); x <= b && l.size < 60; x++) if (x < lo || x > hi) l.add(x); return [...l]; }
const usual = (kind, set) => kind === 'sizes' || kind === 'drills' ? get(setP(kind, set), 'sizes') : [...new Set(Object.keys(Bins.KINDS[kind].sets).flatMap(s => get(setP(kind, s), 'sizes') || []))].filter(x => typeof x === 'number');
const FILL = ['fill', 'fillup', 'rest', 'fillwithbins', 'binsfortherest', 'fillrest', 'fillwithemptybins'];

// one phrase -> { q: a bin without its place, size: said, at, n, fill } or { why } (it is a bin, but something is not possible) or null: nothing that is known here. near: words that are close (plain.js: close())
function phrase(t, near) {
  if (Array.isArray(t)) { const q = Things.bin(t); return q ? { q, size: true, at: [q[1], q[2]], n: 1, exact: true } : { why: 'this is not a bin.' }; }
  t = String(t).trim(); if (/^\[.*\]$/s.test(t)) { try { return phrase(JSON.parse(t)); } catch (_) { return { why: 'this is not a bin.' }; } }
  let labels = null, n = 1, m; const i = t.indexOf('='); if (i >= 0) { labels = /\u0002/.test(t) ? t.slice(i + 1).split('\u0002') : t.slice(i + 1).split(';'); labels = labels.map(x => x.trim()); t = t.slice(0, i); }
  t = t.replace(/[\u0001-\u0003]/g, ' ').replace(/[–—]/g, '-').trim(); const said = t, fill = /^(.*?)\s*(?:\b(\d{1,2})\s*u)?$/i.exec(t); if (fill && FILL.includes(canon(fill[1]))) return { fill: true, u: fill[2] === undefined ? null : Math.min(40, +fill[2]) };
  const cut = (re, f) => { m = re.exec(t); if (m) { f(m); t = `${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}`.trim(); } return !!m; };
  cut(/^(\d{1,2})\s*[*×]\s*(?=\S)/, m => { n = +m[1]; }); let at = null, turn = null, u = null, size = null, mm = null, rooms = null, drive = null, sizes = null, count = null; const N = '(\\d+(?:\\.\\d+)?)';
  cut(/\bat\s+(\d{1,2})\s*x\s*(\d{1,2})\b/i, m => { at = [+m[1] - 1, +m[2] - 1]; }); cut(/\bturned(?:\s+(\d))?\b/i, m => { turn = m[1] === undefined ? 1 : +m[1] % 4; }); cut(/\b(\d{1,2})\s*u\b/i, m => { u = +m[1]; });
  cut(new RegExp(`${N}\\s*x\\s*${N}(?:\\s*x\\s*${N})?\\s*mm\\b`, 'i'), m => { mm = m.slice(1).filter(x => x !== undefined).map(Number); });
  let bowls = false; cut(/\bcompartments?\s+(\d)\s*x\s*(\d)\b/i, m => { rooms = [+m[1], +m[2]]; }) || cut(/\b(?:with\s+)?(\d)\s*x\s*(\d)\s+(?:compartments?|rooms?|bowls)\b/i, m => { rooms = [+m[1], +m[2]]; bowls = /bowls$/i.test(m[0]); }); if (bowls) t = `bowls ${t}`;
  cut(/\b(\d{1,2})\s*x\s*(\d{1,2})\b/i, m => { size = [+m[1], +m[2]]; });
  const about = s => { const l = s.replace(/\b(a|an|the|of|for|in|with|some|pack|packs|pcs|pieces)\b/gi, ' '), c = canon(l); return NAMES.get(canon(s)) || NAMES.get(c) || NAMES.get(c.replace(/s$/, '')) || NAMES.get(c.replace(/(holder|bin|tray|organizer)$/, '')) || NAMES.get(bag(l)); };
  let is = t && about(t); if (!is && !t && rooms) is = NAMES.get('bin');
  let way = null; if (!is) cut(/\b(lying|standing)(?:\s+(?:down|up))?\b/i, m => { way = /^l/i.test(m[1]) ? 'lie' : 'stand'; });
  if (way) is = about(t);
  if (!is) {
    cut(/\b(1\/4|3\/8|1\/2)\s*(?:"|''|in\b|inch(?:es)?\b|drive\b)?/i, m => { drive = m[1]; });
    cut(new RegExp(`${N}\\s*(?:mm)?\\s*(?:-|to)\\s*${N}\\s*(?:mm\\b)?`, 'i'), m => { sizes = [+m[1], +m[2]]; if (sizes[0] > sizes[1]) sizes.reverse(); });
    cut(new RegExp(`^${N}(?=\\s)`), m => { count = +m[1]; }); if (count === null || !sizes) { const l = []; while (cut(new RegExp(`(?:^|\\s)${N}\\s*(?:mm\\b)?$`), m => l.unshift(+m[1]))); if (l.length === 1 && count === null && !sizes) count = l[0], sizes = sizes || null; else if (l.length && !sizes) sizes = { list: l }; if (l.length === 1 && count === l[0]) count = { after: l[0] }; }
    is = about(t); if (!is && count === null) { const w = t; if (cut(new RegExp(`\\s${N}\\s`), m => { count = +m[1]; })) { is = about(t); if (!is) { t = w; count = null; } } } if (!is && drive && !canon(t)) is = NAMES.get('sockets');
  }
  let read = null; if (!is && near && canon(t)) { const s = near(canon(t), [...NAMES.keys()]); if (s && s.sure) { is = NAMES.get(canon(s.sure)); read = is.w; } }
  if (!is) return null;
  // ---- the answers
  let { kind, set } = is; if (drive && kind === 'sizes') set = DRIVES[drive]; else if (drive) return { why: `“${said}”: only sockets have a drive.` }; let P = setP(kind, set).map(x => x.slice()), after = count && typeof count === 'object' ? count.after : null, before = typeof count === 'number' ? count : null; const why = x => ({ why: `“${said}”: ${x}` }), S = get(P, 'sizes'), sized = S && S.length && typeof S[0] === 'number', K = Bins.KINDS[kind], q0 = K.ask.find(x => x && x[0] === 'count');
  if (sized && after !== null) { sizes = { list: [after] }; after = null; } if (after !== null) before = after;
  if (sizes) {
    if (!sized) return why(kind === 'wrenches' ? 'only wrenches in mm can say their sizes here.' : 'it has no list of sizes. Write how many, like 12 AA batteries.');
    let l = sizes.list || range(sizes[0], sizes[1], usual(kind, set)); l = [...new Set(l)].sort((a, b) => a - b); if (S[0] > S[S.length - 1]) l.reverse(); put(P, 'sizes', l);
  }
  if (before !== null) {
    if (kind === 'parts') { const s = Object.keys(K.sets).find(s => { const Q = setP(kind, s); return get(Q, 'nx') * get(Q, 'ny') === before; }); if (!s) return why('write bowls like 3x2 bowls.'); P = setP(kind, s).map(x => x.slice()); }
    else if (kind === 'plain') { if (before > 60) return why('that is too many.'); n = before; }
    else if (sized) { const s = Object.keys(K.sets).find(s => { const l = get(setP(kind, s), 'sizes'); return l.length === before && (kind !== 'sizes' || s === set) && (kind !== 'drills' || get(setP(kind, s), 'what') === get(P, 'what')); }); if (!s) return why('write their sizes, like 8-19 or 8 10 13.'); if (!sizes) P = setP(kind, s).map(x => x.slice()); }
    else if (!q0) return why('write it without a number. For two of the same bin: 2*' + is.w + '.'); else if (before < 1 || before > q0[4]) return why(`up to ${q0[4]} fit in one bin.`); else put(P, 'count', before);
  }
  if (way && kind === 'rounds') put(P, 'way', way);
  if (rooms) { if (kind !== 'plain' && kind !== 'parts') return why('only empty bins and bowls have compartments.'); put(P, 'nx', rooms[0]); put(P, 'ny', rooms[1]); }
  if (mm) {
    if (kind === 'plain' || kind === 'parts') { if (size) return why('it has two sizes.'); size = mm.slice(0, 2).map(x => Math.ceil((x + 3) / 42)); }
    else if (kind === 'trace') { put(P, 'shapes', [[...(mm.length === 3 ? ['rect', ...mm] : ['round', ...mm]), ...(labels && labels[0] ? [labels.join(' ').slice(0, 40)] : [])]]); labels = null; }
    else if (!MM[kind] || mm.length > MM[kind].length) return why(MM[kind] ? `write its size as ${MM_IS[kind]}, in mm.` : 'its size in mm cannot be said here.');
    else { if (kind === 'grooves') put(P, 'sizes', []), get(P, 'count') === undefined && put(P, 'count', 8); mm.forEach((x, i) => put(P, MM[kind][i], x)); if (kind === 'tools' || kind === 'knives') { const l = get(P, 'length'); if (get(P, 'shortest') > l) put(P, 'shortest', l); } }
  } else if (is.sized) return why(`its size is missing. Write ${MM_IS[kind]}, in mm, like ${kind === 'rounds' ? '6 round things 30x80mm' : kind === 'trace' ? 'pocket 60x40x12mm' : '4 flat things 66x91x20mm'}.`);
  if ((kind === 'knives' || kind === 'tools') && get(P, 'items') && ['count', 'length', 'blade', 'handle'].some(k => get(P, k) !== undefined)) P = P.filter(x => x[0] !== 'items');      // so many that are alike, instead of the ones of the ready set
  if (is.sized || mm && get(P, 'labels') && kind === 'rounds') P = P.filter(x => x[0] !== 'labels');
  if (labels) { if (labels.length > 1 || labels[0]) put(P, 'labels', labels); else P = P.filter(x => x[0] !== 'labels'); }
  const w = size || [1, 1], q = Things.bin([kind, 0, 0, w[0], w[1], turn || 0, P, u === null ? 0 : u]); if (!q) return why('this is not possible.');
  for (const [k, v] of mm ? MM[kind] ? mm.map((x, i) => [MM[kind][i], x]) : [] : []) if (get(q[6], k) !== v) return why(`${v} mm is not possible. ${Bins.KINDS[kind].ask.filter(x => x && x[0] === k).map(x => `From ${x[3]} to ${x[4]} mm.`).join('')}`);
  if (n < 1 || n > 60) return why('that is too many.');
  return { q, size: !!size, at, turned: turn !== null, u: u !== null, n, plain: kind === 'plain' && !get(P, 'thread') && !get(P, 'sample'), read, w: is.w, said };
}

const NEEDS = (q, m) => m && (m[0] > q[3] || m[1] > q[4]);
// phrases -> { bins, told: sentences, notes: when something simpler does it as well, high: the bins that are too high for this drawer [{ what, need, have, q }] }. dr: Things.drawer(); style: how words are on bins; near: see phrase(); keep: round things that stand if there is room do not lie down, as the drawer gets higher for them
function read(list, dr, style, near, keep) {
  const told = [], notes = [], high = []; let l = [], lost = 0; const { W, D } = dr, tall = dr.fixed || !dr.u ? 0 : dr.u, add = (q, x) => {
    if (!x.exact && !keep) { const o = q; q = Things.fitted(q, dr, style); if (q !== o && get(q[6], 'way') === 'lie') { const c = Things.standing(o, dr, style); if (c.ask === 'space') told.push(`“${x.said}”: this drawer is too low to stand them, so they lie down. That takes ${c.lie.squares.join(' x ')} squares; standing it is ${c.stand.squares.join(' x ')}.`); } }
    const m = Things.least(q, dr, style);
    if (!x.size && (q[0] !== 'plain' || x.plain === false)) { if (!m) { told.push(`“${x.said}” is too big for a bin, so it was left out.`); return false; } q[3] = m[0]; q[4] = m[1]; }
    const s = x.at ? Things.inside(Object.assign(q.slice(), { 1: x.at[0], 2: x.at[1] }), W, D) && Things.free(Object.assign(q.slice(), { 1: x.at[0], 2: x.at[1] }), l, W, D) ? Object.assign(q.slice(), { 1: x.at[0], 2: x.at[1] }) : null : null, p = s || (x.exact ? null : Things.spot(q, l, W, D));
    if (x.at && !s && p) told.push(`“${x.said}”: that place is not free, so it stands at ${p[1] + 1}x${p[2] + 1}.`); if (!p) { lost++; const size = `${q[3]} x ${q[4]}`; told.push(`There is no room for ${x.said ? `“${x.said}”` : `a bin`} (${size} squares) in ${W} x ${D}, so it was left out.`); return false; }
    if (p[0] === 'trace') { const t = Bins.plainer(Object.fromEntries(p[6])); if (t) notes.push(`${x.said ? `“${x.said}”` : 'A place in a thing’s own shape'}: ${t}`); }
    l.push(p); const see = Things.look(p, dr, style), w = see.wrong.find(w => w.what === 'high'); if (w) high.push({ ...w, q: p, what: x.said || Things.title(p) }); if (see.wrong.some(w => w.what !== 'high')) told.push(`“${x.said || Things.title(p)}” does not fit in ${p[3]} x ${p[4]} squares.${m ? ` It needs ${p[5] % 2 !== q[5] % 2 ? `${m[1]} x ${m[0]}` : `${m[0]} x ${m[1]}`}.` : ''}`); return true;
  };
  for (const t of list) {
    const x = typeof t === 'object' && t && !Array.isArray(t) && t.said !== undefined ? t : phrase(t, near); if (!x) { told.push({ unknown: t }); continue; } if (x.why) { told.push(`${x.why[0].toUpperCase()}${x.why.slice(1)} It was left out.`); continue; }
    if (x.fill) { l = Things.fill(l, W, D, x.u ?? tall); continue; } if (x.read) told.push(`“${x.said}” was read as “${x.read}”.`);
    for (let i = 0; i < x.n; i++) { if (l.length >= Things.MANY) { told.push(`${Things.MANY} bins are the most in one drawer.`); break; } const q = JSON.parse(JSON.stringify(x.q)); if (x.plain && !x.u) q[7] = tall; if (!add(q, x)) break; }
  }
  return { bins: l, told: told.filter((t, i) => told.findIndex(o => same(o, t)) === i), notes: [...new Set(notes)], high };
}

// ---- bins -> phrases: read() makes the same bins of them again. What no word can say stays as it is in the model: ["plain",0,0,2,2,0,[...],6]
const num = v => String(v), cut3 = l => l.map(num).join(' ');
function phraseOf(q, now, dr, style) {
  const [kind, x, y, w, d, turn, P, u] = q, K = Bins.KINDS[kind], bare = kind === 'plain' && get(P, 'nx') === undefined && get(P, 'ny') === undefined, sets = bare ? [''] : Object.keys(K.sets).filter(s => WORD[`${kind}|${s}`]), score = s => { const Q = setP(kind, s); return Q.filter(([k, v]) => !same(get(P, k), v)).length * 2 + P.filter(([k]) => get(Q, k) === undefined).length; };
  const known = Things.setOf(q), set = bare ? '' : known && sets.includes(known) ? known : sets.sort((a, b) => score(a) - score(b))[0]; if (set === undefined) return null; const Q = setP(kind, set), v = k => get(P, k), b = k => get(Q, k), o = [];
  let called = '', name = bare ? 'plain bin' : kind === 'sizes' && driveOf(set) ? `${driveOf(set)} inch sockets` : WORD[`${kind}|${set}`]; const mm = MM[kind];
  if (kind === 'plain' && !bare && !(v('nx') === 1 && v('ny') === 1) || kind === 'parts' && !same([v('nx'), v('ny')], [b('nx'), b('ny')])) { if (kind === 'plain') { o.push(`compartments ${v('nx')}x${v('ny')}`); name = 'bin'; } else name = `${v('nx')}x${v('ny')} bowls`; }
  if (v('count') !== undefined && v('count') !== b('count')) name = `${v('count')} ${name}`;
  if (v('sizes') && v('sizes').length && !same(v('sizes'), b('sizes')) && typeof v('sizes')[0] === 'number') { const l = v('sizes').slice().sort((a, b) => a - b), r = b('sizes').length ? range(l[0], l[l.length - 1], usual(kind, set)) : []; name += ` ${l.length > 2 && same(r.sort((a, b) => a - b), l) ? `${l[0]}-${l[l.length - 1]}` : cut3(l)}`; if (l.length === 1) name = name.replace(/ (\S+)$/, ' $1mm'); }
  if (kind === 'trace' && !same(v('shapes'), b('shapes')) && v('shapes').length === 1 && /^(rect|round)$/.test(v('shapes')[0][0]) && !/[;=]/.test(v('shapes')[0][v('shapes')[0][0] === 'rect' ? 4 : 3] || '')) { const s = v('shapes')[0], n = s[0] === 'rect' ? 4 : 3; name = 'pocket'; o.push(`${s.slice(1, n).join('x')}mm`); called = s[n] || ''; }
  else if (mm && mm.some(k => v(k) !== b(k)) && mm.every(k => v(k) !== undefined)) o.push(`${mm.map(v).join('x')}mm`);
  const L = v('labels'), lab = called ? `=${called}` : same(L, b('labels')) ? '' : L ? `=${L.map(t => t.replace(/[;=]/g, ' ')).join(';')}` : '=', say = more => [name, ...o, ...more].join(' ') + lab;
  // as little as it takes: the size, the place, a turn, the height
  const tries = [[], [`${w}x${d}`], [`${w}x${d}`, `${u}u`], [`${w}x${d}`, `at ${x + 1}x${y + 1}`], ...(turn ? [[`${w}x${d}`, `turned ${turn}`], [`${w}x${d}`, `turned ${turn}`, `${u}u`]] : []), [`${w}x${d}`, `at ${x + 1}x${y + 1}`, ...(turn ? [`turned ${turn}`] : []), `${u}u`]];
  if (kind === 'rounds' && v('way') !== b('way') && v('way')) tries.push(...tries.map(t => [v('way') === 'lie' ? 'lying' : 'standing', ...t]));
  for (const t of tries) { const s = say(t), p = phrase(s); if (!p || p.why || p.fill) continue; const r = again(p, now, dr, style); if (r && same(r, q)) return s; }
  return null;
}
// where one phrase puts its bin after the ones that are there
function again(x, now, dr, style) {
  const q = Things.fitted(JSON.parse(JSON.stringify(x.q)), dr, style); if (x.plain && !x.u) q[7] = dr.fixed || !dr.u ? 0 : dr.u; if (!x.size && (q[0] !== 'plain' || x.plain === false)) { const m = Things.least(q, dr, style); if (!m) return null; q[3] = m[0]; q[4] = m[1]; }
  if (x.at) { q[1] = x.at[0]; q[2] = x.at[1]; return Things.free(q, now, dr.W, dr.D) ? q : null; } return Things.spot(q, now, dr.W, dr.D);
}
function say(l, dr, style) {
  const out = [], tall = dr.fixed || !dr.u ? 0 : dr.u, last = l[l.length - 1]; let end = l.length; while (end > 0 && l[end - 1][0] === 'plain' && !l[end - 1][6].length && l[end - 1][7] === last[7]) end--;
  while (end < l.length && !same(Things.fill(l.slice(0, end), dr.W, dr.D, last[7]), l)) end++; if (end > l.length - 2) end = -1;       // (from there on: fill)
  for (let i = 0; i < l.length; i++) {
    if (i === end) { out.push(last[7] === tall ? 'fill' : `fill ${last[7]}u`); break; } const s = phraseOf(l[i], l.slice(0, i), dr, style) || l[i], was = out[out.length - 1]; if (typeof s !== 'string') { out.push(s); continue; }
    // several of the same
    if (!/^\d+\*/.test(s)) { const m = typeof was === 'string' && /^(?:(\d+)\*)?([^]*)$/.exec(was), n = m ? +(m[1] || 1) : 0; if (n && n < 60) { const p = phrase(m[2]); if (p && !p.why && !p.fill && !p.at && same(again(p, l.slice(0, i), dr, style), l[i])) { out[out.length - 1] = `${n + 1}*${m[2]}`; continue; } } }
    out.push(s);
  }
  return out;
}
// for the guide: the words by the groups of the page: [[group, [word, ...]], ...]
const words = () => Bins.SHELF.map(([g, l]) => [g, [...new Set(l.map(([k, s]) => WORD[`${k}|${s}`] || ''))].filter(Boolean)]);
const api = { read, say, phrase, words, names: () => [...new Set(MORE.map(x => x[0]))], known: t => { const x = phrase(t); return !!x; } };
if (node) module.exports = api; else root.BinWords = api;
})(typeof self !== 'undefined' ? self : this);
