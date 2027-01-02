// The filaments of the pieces and of their text and symbols: one table for the 3D view, the controls and the 3MF, so they always agree.
// The model gives every piece its own slightly different color (gridfinidrawer.scad: pc, pt); from it the page knows which piece it is drawing.
// body: the piece; text: the names on it (and the words on a label); use: the symbols for everyday use, on the slider levers and by the lock.
// paint = { body: {group: code}, text: {all: code, group: code}, use: {all: code, group: code}, piece: {key: {body, text, use}} }: only what the user changed; code: a Bambu Lab
// product code or another maker's filament (filaments.js). Drawer fronts: 'drawer_face' is all of them, 'drawer_face_0' the bottom drawer's, 'drawer_face_1' the next one's ... Their labels: 'labels', 'labels_0' ...
// Everything that is there once for each drawer has a color for each: 'handles_2' is the third drawer's fold-out handle, 'pull_2' the handle that is printed together with its front, 'drawer_side_left_2', 'slider_right_2' ...
// A handle on a front ('pull') has the color of that front until it gets its own; it is printed on it, so it is the same material.
// A drawer in one piece can have its handle, sides, back and bottom in other colors than its front (lib/drawer_colors.scad): 'one_sides', and 'one_sides_2' for the third drawer. Like a handle on a front,
// they have the front's color until they get their own. Where the front clicks on, sides and back start from the color of the drawer's body, which is that of its bottom: 'body_sides_2'. That is the same choice, kept as 'one_sides_2' (own).
// A piece takes its own filament, else (a front) that of all fronts, else its group's; its text its own, its group's, the default text color,
// its symbols their own, their group's, the default for symbols, or whatever its text has; black or white where that would not stick (another family) or not show. filament() decides, for everybody.
(function (root) {
'use strict';
const F = typeof module !== 'undefined' && module.exports ? require('./filaments.js') : root.Filaments;
const M = (f, n) => typeof module !== 'undefined' && module.exports ? require(f) : root[n], Themed = () => M('./theming.js', 'Theming'), Worn = () => M('./skins.js', 'Skins');      // themes (paint.theme), and what lies on a part
const A = typeof module !== 'undefined' && module.exports ? require('./art.js') : root.Art;      // a picture on the outside: paint.art
const TEXT = '10100', SEEN = 1.8, BASE = F.TYPES[0].id, BED = Object.keys(F.PRINTER)[0], BASE_BIN = '10104';      // BASE: the type to fall back to       // SEEN: the least contrast at which text still shows
// body: the filament it starts with (feet: the printer's first TPU that prints with its usual hotend, in black); t: false: carries no text; like: takes that group's color until it gets its own
const GROUPS = [
  { k: 'cabinet', name: 'Cabinet', body: '10105', u: true },
  { k: 'drawer', name: 'Drawers', body: '10604', u: true },
  { k: 'slider', name: 'Sliders', body: '10104', u: true },
  { k: 'label', name: 'Drawer labels', body: '10100' },
  { k: 'handles', name: 'Drawer handles', body: '10604', like: 'drawer', t: false },
  { k: 'carry_handle', name: 'Carry handle', body: '10301', t: false },
  { k: 'ch_dowel', name: 'Handle pins', body: '10102', t: false },
  { k: 'lock_bar', name: 'Lock bar', body: '10200', u: true },
  { k: 'lock_portal', name: 'Lock frame (inside)', body: '10402', t: false },
  { k: 'feet', name: 'Feet', body: null, t: false },
  { k: 'joining', name: 'Joining keys', body: '10401', t: false },
  { k: 'bins', name: 'Bins', body: '10104' },
  { k: 'pull', name: 'Handles on the fronts', t: false },
  { k: 'one', name: 'Parts of one-piece drawers', t: false },
];
const P = (k, g, name, body, text, use) => ({ k, g, name, body, text, use });
const PIECES = [
  P('cabinet_side_left', 'cabinet', 'Cabinet Left', '3a3d41', 'f2f2e1'), P('cabinet_side_right', 'cabinet', 'Cabinet Right', '3a3d42', 'f2f2e2'),
  P('cabinet_top', 'cabinet', 'Cabinet Top', '3a3d43', 'f2f2e3', 'f2f2ec'), P('cabinet_bottom', 'cabinet', 'Cabinet Bottom', '3a3d44', 'f2f2e4'), P('cabinet_back', 'cabinet', 'Cabinet Back', '3a3d45', 'f2f2e5'),
  P('floor_base', 'cabinet', 'Floor base', '3a3d46'),
  P('drawer_face', 'drawer', 'Drawer Front', '4a5fc1', 'f2f2e6'), P('drawer_side_left', 'drawer', 'Drawer Left', '4a5fc2', 'f2f2e7'), P('drawer_side_right', 'drawer', 'Drawer Right', '4a5fc3', 'f2f2e8'),
  P('drawer_back', 'drawer', 'Drawer Back', '4a5fc4', 'f2f2e9'), P('drawer_floor', 'drawer', 'Drawer Bottom', '4a5fc5', 'f2f2ea'),
  P('drawer_body', 'drawer', 'Drawer Body', '4a5fc7', undefined, 'f2f2ed'), P('drawer_cover', 'drawer', 'Drawer Cover', '4a5fc8'),
  P('slider_left', 'slider', 'Left Slider', 'd9d4c7', '1b1b1b', '1b1b1e'), P('slider_right', 'slider', 'Right Slider', 'd9d4c8', '1b1b1c', '1b1b1f'),
  P('labels', 'label', 'Drawer labels', 'f2f2ee', '1b1b1d'), P('handles', 'handles', 'Drawer handles', '4a5fc6'), P('pull', 'pull', 'Handles on the fronts', 'pull|body'),
  P('carry_handle', 'carry_handle', 'Carry handle', 'e8a33a'), P('ch_dowel', 'ch_dowel', 'Handle pins', '9aa0a6'),
  P('lock_bar', 'lock_bar', 'Lock bar', 'c0392b', undefined, 'f2f2eb'), P('lock_portal', 'lock_portal', 'Lock frame', 'e2b13c'),
  P('one_pull', 'one', 'One-Piece Drawer: Handle', 'one_pull|body'), P('one_sides', 'one', 'One-Piece Drawer: Sides', 'one_sides|body'), P('one_back', 'one', 'One-Piece Drawer: Back', 'one_back|body'), P('one_bottom', 'one', 'One-Piece Drawer: Bottom', 'one_bottom|body'),
  P('feet', 'feet', 'Feet', '2c2c2c'), P('joining', 'joining', 'Joining keys', 'e0a030'), P('bins', 'bins', 'Bins', 'd9d4c9', '1b1b20'),
];
const D = typeof module !== 'undefined' && module.exports ? require('./drawers.js') : root.Drawers, { MOST: FRONTS, frontTag, labelTag } = D;         // the most drawers a cabinet has
for (let n = 0; n < FRONTS; n++) PIECES.push({ ...P('drawer_face_' + n, 'drawer', `Drawer Front ${n + 1}`, frontTag(n, 0), frontTag(n, 1), frontTag(n, 2)), of: 'drawer_face', n });
for (let n = 0; n < FRONTS; n++) PIECES.push({ ...P('labels_' + n, 'label', `Drawer Label ${n + 1}`, labelTag(n, 0), labelTag(n, 1)), of: 'labels', n });
// the other parts that every drawer has: one more piece for each drawer. Their tags in the 3D view are 'piece|what'
const SINGLE = ['handles', 'pull', 'drawer_side_left', 'drawer_side_right', 'drawer_back', 'drawer_floor', 'drawer_body', 'slider_left', 'slider_right', 'drawer_cover', 'one_pull', 'one_sides', 'one_back', 'one_bottom'], EACH = ['drawer_face', 'labels', ...SINGLE];
for (const k of SINGLE) { const p = PIECES.find(p => p.k === k), tag = (n, w) => `${k}_${n}|${w}`; for (let n = 0; n < FRONTS; n++) PIECES.push({ ...P(`${k}_${n}`, p.g, `${k === 'pull' ? 'Handle on Front' : k === 'handles' ? 'Drawer Handle' : p.name} ${n + 1}`, tag(n, 'body'), p.text && tag(n, 'text'), p.use && tag(n, 'use')), of: k, n }); }
for (const k of ['sides', 'back']) for (let n = 0; n < FRONTS; n++) PIECES.push({ ...P(`body_${k}_${n}`, 'one', `${PIECES.find(p => p.k === 'one_' + k).name} ${n + 1}`, `body_${k}_${n}|body`), of: 'one_' + k, n, own: `one_${k}_${n}` });
const front = n => 'drawer_face_' + n, label = n => 'labels_' + n, each = (k, n) => `${k}_${n}`;
const AT = new Map(PIECES.map(p => [p.k, p])), piece = k => AT.get(k), keep = k => (AT.get(k) || {}).own || k, group = k => GROUPS.find(g => g.k === k);
const familyTypes = (bed, fam) => F.typesFor(bed, fam === 'TPU').filter(t => t.family === fam).map(t => t.id);
const typeName = id => F.type(id).name;
// TPU that needs a hotend the printer does not come with (Bambu Studio refuses it on the others: its printers/filaments_blacklist.json). The page says so, and the feet of a new design do not start with it (design.js has a rule for the ones from before: OLD_TPU)
const HOTEND = { h2d: { GFU04: 'TPU High Flow hotend' }, h2dp: { GFU04: 'TPU High Flow hotend' }, p3c: { GFU06: 'hotend for 2.85 mm filament' } }, hotend = (bed, type) => (HOTEND[bed] || {})[type] || '';
const firstTPU = bed => familyTypes(bed, 'TPU')[0], easyTPU = bed => familyTypes(bed, 'TPU').find(t => !hotend(bed, t));
// '' or what to do about the hotend that this filament needs
const hotendNote = (code, bed) => { const f = F.get(code), h = hotend(bed, f.type); return h ? `${f.typeName} needs the ${h} on this printer. With the usual one, choose ${typeName(easyTPU(bed))} for the feet, under Colors.` : ''; };
// a filament the printer has a preset for: this one, or the closest color of the first type of its family (else PLA Basic)
function onPrinter(code, bed) {
  const f = F.get(code); if (!f) return onPrinter(TEXT, bed);      // (a filament this page does not know)
  if (!bed || F.has(bed, f.type)) return code;
  return F.nearest(f.hex, [familyTypes(bed, f.family)[0] || BASE]).code;
}
// the same plastic of any brand: for a printer that has none of its own (ABS on an A1 mini), and for a filament that somebody typed in (its kind has no other colors)
const anyBrand = fam => F.LINES.filter(t => t.maker === 'any' && t.family === fam).map(t => t.id);
// black or white, whichever shows better on it, in the piece's own type or in the first type of its family that has them
function plainText(body, bed) {
  const f = F.get(body), black = contrast(f.hex, '#000000') > contrast(f.hex, '#ffffff'), want = black ? '#000000' : '#ffffff', ids = familyTypes(bed || BED, f.family);
  // (other makers' black and white are seldom exactly that: near enough will do)
  if (f.brand !== undefined || F.other(bed)) for (const id of [f.type, ...ids]) { const c = F.closest(want, id); if (c && contrast(c.hex, f.hex) >= 0.7 * contrast(want, f.hex)) return c.code; }
  for (const id of [f.type, ...ids]) { const c = F.colorsOf(id).find(x => x.hex === want); if (c) return c.code; }
  return (F.nearest(want, ids.length ? ids : anyBrand(f.family)) || f).code;
}
function textOn(body, text, bed) {
  const b = F.get(body), t = F.get(text);
  return t.family === b.family && contrast(b.hex, t.hex) >= SEEN ? text : plainText(body, bed);
}
const bodyOf = (paint, g, bed) => onPrinter((paint.body || {})[g.k] || (g.like && (paint.body || {})[g.like]) || (g.body && F.start(g.body, bed)) || F.nearest('#000000', [easyTPU(bed || BED)]).code, bed);
// the text or symbol color of a group without a piece's own; of('text'): a piece's own text color
const shared = (paint, gk, what, of, bed) => { const T = paint.text || {}, U = paint.use || {}; return (what === 'use' && (U[gk] || U.all || (of && of('text')))) || T[gk] || T.all || F.start(TEXT, bed); };
// the color c, in the material that something of color `on` has: what is printed on it has to stick
const sticks = (c, on, bed) => { const a = F.get(c), b = F.get(on); return a.family === b.family ? c : (F.nearest(a.hex, [b.type, ...familyTypes(bed || BED, b.family), ...anyBrand(b.family)].filter(t => F.colorsOf(t).length).slice(0, 1)) || b).code; };
// a bin with a color of its own (things.js: color): 'body<code'; the words on it 'text<code of the words, or nothing<code of the bin'
const binBody = (c, bed) => onPrinter(F.known(c) && F.get(c).family !== 'TPU' ? c : BASE_BIN, bed);
// what the text of a piece is on: the piece itself, but the name on a drawer in one piece is on its bottom
const ground = (paint, k, what) => { const p = piece(k), q = paint.piece || {}; return p.of === 'drawer_face' && what === 'text' && ((q['one_bottom_' + p.n] || {}).body || (q.one_bottom || {}).body) ? 'one_bottom_' + p.n : k; };
// the filament of a piece ('body'), of the text on it ('text') or of its symbols ('use'); bed: the printer's key (fit.js)
function filament(paint, k, what, bed) {
  // a picture on this part: 'art:code' is the filament of one of its colors; 'art' only says whether two parts have the same one on them
  if (what.startsWith('art:')) return sticks(onPrinter(what.slice(4), bed), filament(paint, k, 'body', bed), bed); if (what === 'art') { const p = piece(k); return p && ['drawer_face', 'handles', 'drawer_side_left', 'drawer_side_right'].includes(p.of) && (paint.art || paint.theme) && Worn() ? Worn().sign(paint, p.n, p.of) : ''; }
  if (what.startsWith('body<')) return binBody(what.slice(5), bed); if (what.startsWith('text<')) { const [, w, b] = what.split('<'); return textOn(binBody(b, bed), onPrinter(F.known(w) ? w : ((paint.piece || {}).bins || {}).text || shared(paint, 'bins', 'text', null, bed), bed), bed); }
  // (words on bins: 'text:code' is the color of one bin's own; 'words': on bins that are part of a drawer, as on all bins but readable on that drawer)
  const w = what.startsWith('text:') ? what.slice(5) : what === 'words' ? ((paint.piece || {}).bins || {}).text || shared(paint, 'bins', 'text', null, bed) : ''; if (w) return textOn(filament(paint, k, 'body', bed), onPrinter(F.known(w) ? w : TEXT, bed), bed);
  const p = piece(k), g = group(p.g), q = paint.piece || {}, of = w => (q[p.own || k] || {})[w] || (p.of && (q[p.of] || {})[w]), own = of(what), T = !own && paint.theme && Themed() ? Themed().color(paint, p, what) : '';      // (T: what its theme gives it. Anything set by hand goes before)
  if (p.g === 'pull') { const c = own || (paint.body || {}).pull || T, on = filament(paint, p.of ? front(p.n) : 'drawer_face', 'body', bed); return c ? sticks(onPrinter(c, bed), on, bed) : on; }
  if (p.g === 'one') { const on = filament(paint, p.own ? each('drawer_body', p.n) : p.of ? front(p.n) : 'drawer_face', 'body', bed); return own || T ? sticks(onPrinter(own || T, bed), on, bed) : on; }
  if (what === 'body') { const B = paint.body || {}; return own ? onPrinter(own, bed) : T && !B[g.k] && !(g.like && B[g.like]) ? onPrinter(T, bed) : bodyOf(paint, g, bed); }
  const on = filament(paint, ground(paint, k, what), 'body', bed); if (what === 'text' && !own && ((paint.art || []).length || paint.theme) && A) { const c = inkOf(paint, k, on, bed); if (c) return c; }
  const hand = own || (paint.text || {})[g.k] || (paint.text || {}).all, c = textOn(on, onPrinter(own || (T && !hand ? T : '') || shared(paint, g.k, what, of, bed), bed), bed);
  return k === 'cabinet_back' && what === 'text' && !hand && paint.theme && Themed() ? scans(paint, c, on, bed) : c;
}
// the code on the back of a cabinet in a theme's color: a phone needs more contrast than an eye (backcode.js: CLEAR). Another of the theme's colors then, or black or white
const SCANS = 3;
function scans(paint, c, on, bed) {
  const see = x => contrast(F.get(x).hex, F.get(on).hex); if (see(c) >= SCANS) return c; const t = Themed(), r = t.of(paint.theme), l = r && t.about(r.id) ? t.printed(r, paint.theme) : [];
  const b = l.filter(Boolean).map(x => sticks(onPrinter(x, bed), on, bed)).sort((a, b) => see(b) - see(a))[0]; return b && see(b) >= SCANS ? b : plainText(on, bed);
}
// The name on a part with a picture takes one of the picture's colors, whichever shows best: one spool less. '': the picture has none that shows
const ART_ON = { cabinet_side_left: 'left', cabinet_side_right: 'right', cabinet_top: 'top' };
function inkOf(paint, k, on, bed) {
  const p = piece(k), l = paint.art && A.layerOf(paint.art, p.of === 'drawer_face' ? 'front_' + p.n : ART_ON[k] || '-', paint.theme), t = !l && paint.theme && Themed() && p.g !== 'label' ? Themed() : null; if (l && (l.ink === 'groove' || l.how === 'relief' && l.ink !== 'steps')) return '';
  const r = t && t.of(paint.theme, p.n), a = r && t.about(r.id), list = l ? (l.colors || []).slice(1, A.nOf(l)) : a && (p.of === 'drawer_face' || ART_ON[k] || Themed().shows(r, a) && /^drawer_side/.test(p.of || '')) ? t.printed(r, paint.theme) : []; if (!list.length) return '';
  const see = c => contrast(F.get(c).hex, F.get(on).hex), best = l => { const c = l.filter(Boolean).map(x => sticks(onPrinter(x, bed), on, bed)).sort((a, b) => see(b) - see(a))[0]; return c && see(c) >= SEEN ? c : ''; };
  return best(list) || (r && r.most ? best(Object.values((paint.theme.c || {}).ink || {})) : '');      // (a theme that was cut down to the printer's places: then the black or white of its labels, which is there already)
}
// what of a drawer in one piece can have its own color; body: its front clicks on. grip: the handle is printed on it. Its layers: lib/drawer_colors.scad
const partsOf = (n, body, grip) => body ? ['body_sides_' + n, 'body_back_' + n] : ['one_sides_' + n, 'one_back_' + n, 'one_bottom_' + n, ...(grip ? ['one_pull_' + n] : [])];
// the drawers in one piece that print in more than one color. L: the drawers (drawers.js); g: the settings. -> [{ n, main, parts: [[piece, code] ...] }]: drawer, the color of its front (or its body), and what differs from it
const tones = (paint, L, g, bed) => L.flatMap((d, n) => { const w = D.whole(d); if (!w) return []; const main = filament(paint, w === 'body' ? each('drawer_body', n) : front(n), 'body', bed), parts = partsOf(n, w === 'body', D.held(g, d)).map(k => [k, filament(paint, k, 'body', bed)]).filter(x => x[1] !== main); return parts.length ? [{ n, main, parts }] : []; });
const color = (paint, k, what, bed) => F.get(filament(paint, k, what, bed)).hex;
// the filament a whole group starts from, for its two swatches
function groupFilament(paint, gk, what, bed) { if (gk === 'pull') return filament(paint, 'pull', 'body', bed); const b = bodyOf(paint, group(gk), bed); return what === 'body' ? b : textOn(b, onPrinter(shared(paint, gk, what, null, bed), bed), bed); }
const groupColor = (paint, gk, what, bed) => F.get(groupFilament(paint, gk, what, bed)).hex;
// chosen filaments this printer has no preset for: [[chosen, used instead]]
function swapped(paint, bed) {
  const all = new Set([...Object.values(paint.body || {}), ...Object.values(paint.text || {}), ...Object.values(paint.use || {}), ...Object.values(paint.piece || {}).flatMap(q => Object.values(q))]);
  return [...all].map(c => [c, onPrinter(c, bed)]).filter(([a, b]) => a !== b);
}
// which piece a color in the 3D view stands for: {k, what}
const HEX = new Map(PIECES.flatMap(p => [[p.body, { k: p.k, what: 'body' }], ...(p.text ? [[p.text, { k: p.k, what: 'text' }]] : []), ...(p.use ? [[p.use, { k: p.k, what: 'use' }]] : [])]));
for (const [h, k] of [['f2f490', 'drawer_floor'], ['f2f491', 'drawer_body'], ...Array.from({ length: FRONTS }, (_, n) => [frontTag(n, 3), front(n)])]) HEX.set(h, { k, what: 'words' });
for (let n = 0; n < FRONTS; n++) for (const k of ['drawer_floor', 'drawer_body']) HEX.set(`${k}_${n}|words`, { k: `${k}_${n}`, what: 'words' });
const ofHex = hex => HEX.get(hex) || (String(hex).startsWith('bins|') ? { k: 'bins', what: hex.slice(5) } : null) || (String(hex).startsWith('ink:') ? { k: 'bins', what: 'text:' + hex.slice(4) } : null);
// which piece a printed part (or its second-color body) belongs to
function ofPart(part, own) {            // own: the drawer front it is, when fronts differ
  if (/^art:/.test(part)) { const [, k, , , ...c] = part.split(':'); return { k: own || k, what: 'art:' + c.join(':') }; }      // (plater.js: artOn)
  if (part === 'lock_top_marks') return { k: 'cabinet_top', what: 'use' };
  if (part === 'lock_cover') return { k: 'cabinet_top', what: 'body' };
  if (/^(front|cover)_pin/.test(part)) return { k: own || 'drawer_face', what: 'body' };      // the pins have the color of their front
  if (part === 'lock_bar_marks') return { k: 'lock_bar', what: 'use' };
  if (part === 'labels_text') return { k: own || 'labels', what: 'text' };
  if (part === 'labels_plate') return { k: own || 'labels', what: 'body' };
  if (part === 'base_foot' || part === 'base_shim') return { k: 'floor_base', what: 'body' };
  { const w = /^cover_(floor|side_left|side_right|front)_names$/.exec(part); if (w) return { k: own || (w[1] === 'front' ? 'drawer_face' : 'drawer_' + w[1]), what: 'text' }; }
  if (part === 'cover_slats' || part === 'cover_latch') return { k: own || 'drawer_cover', what: 'body' };
  if (/^cover_(?!band)/.test(part)) return { k: own || ({ cover_front: 'drawer_face', cover_handle: 'handles' }[part] || part.replace('cover', 'drawer')), what: 'body' };
  if (part === 'cover_band' || part === 'cabinet_bottom_feet' || part === 'tpu_feet' || part === 'base_foot_tpu') return { k: 'feet', what: 'body' };
  if (part === 'drawer_face_pull') { const p = piece(own); return { k: p && p.n !== undefined ? 'pull_' + p.n : 'pull', what: 'body' }; }
  // the bodies of a drawer in one piece (own: its front or its body)
  { const b = /^drawer_(?:floor|body)_(sides|back|bottom|handle)$/.exec(part), p = b && piece(own); if (b) return { k: (p && p.k.startsWith('drawer_body') || p && p.own ? `body_${b[1]}` : `one_${b[1] === 'handle' ? 'pull' : b[1]}`) + (p && p.n !== undefined ? '_' + p.n : ''), what: 'body' }; }
  // (bin<color of the bin<color of its words)
  if (/^bin(_|$)/.test(part) && !/labels/.test(part) && /^bin</.test(own || '')) { const [, b, w] = own.split('<'); return { k: 'bins', what: /_(words|text)$/.test(part) ? `text<${w}<${b}` : 'body<' + b }; }
  if (/^bin(_|$)/.test(part)) return { k: /labels/.test(part) ? 'labels' : 'bins', what: /_(words|text)$/.test(part) ? part === 'bin_words' && /^ink:/.test(own || '') ? 'text:' + own.slice(4) : 'text' : 'body' };
  if (/_things$/.test(part)) return { k: own || part.slice(0, -7), what: 'words' };
  if (/_supports$/.test(part)) return { k: own || part.slice(0, -9), what: 'body' };      // (in the part's own filament)
  if (/^sbs_/.test(part)) return { k: 'joining', what: 'body' };
  const w = /_(jmarks|names|lever)$/.exec(part), k = w ? part.slice(0, w.index) : part;
  if (!piece(k)) throw new Error(`No color is set for part ${part}`);
  return { k: own || k, what: !w ? 'body' : w[1] === 'lever' ? 'use' : 'text' };
}
// a drawer was taken out or put in: everything in it keeps its color. from: for each drawer now, which one it was (undefined: a new one)
function moveFronts(paint, from) {
  const o = { ...paint, piece: { ...paint.piece } };
  for (const k of EACH) {
    for (let n = 0; n < FRONTS; n++) delete o.piece[each(k, n)];
    from.forEach((was, n) => { const q = was === undefined ? null : (paint.piece || {})[each(k, was)]; if (q) o.piece[each(k, n)] = q; });
  }
  if (paint.art) { o.art = paint.art.flatMap(l => { const m = /^front_(\d+)$/.exec(l.on); if (!m) return [l]; const n = from.indexOf(+m[1]); return n < 0 ? [] : [{ ...l, on: 'front_' + n }]; }); if (!o.art.length) delete o.art; }
  if (paint.theme) { const by = m => m && Object.fromEntries(from.flatMap((was, n) => m[was] ? [[n, m[was]]] : [])), t = o.theme = { ...paint.theme }; if (t.one) t.one = by(t.one); if (t.hand) { t.hand = (t.hand[0] + from.map(was => t.hand[was + 1] || '0').join('')).replace(/0+$/, ''); if (t.hand === '8') delete t.hand; } if (t.c) { t.c = { ...t.c }; for (const w of ['face', 'handle', 'scoop', 'label', 'ink', 'inside', 'sideInk']) if (t.c[w]) t.c[w] = by(t.c[w]); } if (!t.id && !Object.keys(t.one || {}).length) delete o.theme; }
  return o;
}
// what single drawers have of their own: { drawer_side_left: { body, text } ... } of drawer n; and the same given to one
const ofDrawer = (paint, n) => Object.fromEntries(EACH.map(k => [k, ((paint || {}).piece || {})[each(k, n)]]).filter(x => x[1]));
// drawers whose fronts print alike: [[0, 2], [1]]; ks: the drawers to sort; pull(k): the handle is printed on it
const sameFronts = (paint, ks, bed, pull = () => false) => alike(paint, ks, bed, k => [[front(k), 'body'], [front(k), 'text'], [front(k), 'art'], ...(pull(k) ? [['pull_' + k, 'body']] : [])]);
// the same for any part. of(k): what is printed of drawer k: [[piece, what] ...]
function alike(paint, ks, bed, of) {
  const m = new Map();
  for (const k of ks) { const c = of(k).map(([p, w]) => filament(paint, p, w, bed)).join(); m.has(c) ? m.get(c).push(k) : m.set(c, [k]); }
  return [...m.values()];
}
// how well text shows on a piece: 1 (the same) to 21; under SEEN it is hard to read
const lum = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// colors saved before pieces had their own: they were kept by the old color of a group
function migrate(c) {
  const o = { body: {}, text: {}, piece: {} }, B = { '3a3d45': 'cabinet', '4a5fc1': 'drawer', d9d4c7: 'slider', e8a33a: 'carry_handle', '9aa0a6': 'ch_dowel', c0392b: 'lock_bar', e2b13c: 'lock_portal', '2c2c2c': 'feet', e0a030: 'joining' };
  for (const [h, k] of Object.entries(B)) if (c[h]) o.body[k] = c[h];
  if (c.f2f2ee) { o.body.label = c.f2f2ee; o.text.all = c.f2f2ee; }
  if (c['1b1b1b']) o.text.slider = o.text.label = c['1b1b1b'];
  return o;
}
// only known filaments for pieces that exist; colors from before the filaments (#rrggbb) become the closest PLA Basic (feet: the printer's first TPU)
function clean(p, bed, gone = {}) {      // gone: { code: { hex, family } }, for filaments that are no longer sold
  const o = { body: {}, text: {}, use: {}, piece: {} }, obj = v => v && typeof v === 'object' ? v : {}, own = (t, k) => Object.prototype.hasOwnProperty.call(t, k);
  const code = (v, feet) => {
    if (typeof v !== 'string') return null;
    if (/^#[0-9a-f]{6}$/i.test(v)) return F.nearest(v.toLowerCase(), [feet ? firstTPU(bed || BED) : BASE]).code;
    if (own(gone, v)) { const t = F.TYPES.find(x => x.family === gone[v].family) || F.TYPES[0]; v = F.nearest(gone[v].hex, [t.id]).code; }
    return F.known(v) && (F.get(v).family === 'TPU') === feet ? v : null;
  };
  const carries = (g, w) => w === 'body' || (w === 'use' ? !!g.u : g.t !== false);
  p = obj(p);
  for (const w of ['body', 'text', 'use']) for (const [k, v] of Object.entries(obj(p[w]))) {
    const g = group(k), c = code(v, k === 'feet');
    if (c && ((g && carries(g, w)) || (k === 'all' && w !== 'body'))) o[w][k] = c;
  }
  for (const [k, q] of Object.entries(obj(p.piece))) if (piece(k) && !piece(k).own) for (const w of ['body', 'text', 'use']) {
    const c = code(obj(q)[w], k === 'feet');
    if (c && carries(group(piece(k).g), w) && (w !== 'use' || piece(k).use)) (o.piece[k] = o.piece[k] || {})[w] = c;
  }
  if (p.art && A) { const l = A.tidy(p.art, c => F.known(c) && F.get(c).family !== 'TPU'); if (l.length) o.art = l; }
  if (p.theme && Themed()) { const t = Themed().tidy(p.theme, c => F.known(c) && F.get(c).family !== 'TPU'); if (t) o.theme = t; }
  return o;
}
// whether the slider levers have a color of their own (lv_ink in the model); get(name): a setting's value
const leverInk = get => get('lever_marks') === 'color' || ((get('lever_marks') || 'follow') === 'follow' && get('joint_marks') === 'color' && !!get('assembly_marks'));
const api = { leverInk, TEXT, SEEN, FRONTS, GROUPS, PIECES, EACH, SINGLE, front, label, each, ofDrawer, moveFronts, sameFronts, alike, piece, keep, partsOf, ground, tones, group, filament, color, groupFilament, groupColor, swapped, plainText, firstTPU, easyTPU, hotend, hotendNote, typeName, ofHex, ofPart, contrast, migrate, clean };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Paint = api;
})(typeof self !== 'undefined' ? self : this);
