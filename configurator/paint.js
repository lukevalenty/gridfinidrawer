// The filaments of the pieces and of their text and symbols: one table for the 3D view, the controls and the 3MF, so they always agree.
// The model gives every piece its own slightly different color (gridfinidrawer.scad: pc, pt); from it the page knows which piece it is drawing.
// paint = { body: {group: code}, text: {all: code, group: code}, piece: {key: {body, text}} }: only what the user changed; code: a Bambu Lab
// product code (filaments.js). Drawer fronts: 'drawer_face' is all of them, 'drawer_face_0' the bottom drawer's, 'drawer_face_1' the next one's ...
// A piece takes its own filament, else (a front) that of all fronts, else its group's; its text its own, its group's, the default text color,
// or black or white where that would not stick (another family) or not show. filament() decides, for everybody.
(function (root) {
'use strict';
const F = typeof module !== 'undefined' && module.exports ? require('./filaments.js') : root.Filaments;
const TEXT = '10100', SEEN = 1.8, BASE = F.TYPES[0].id, BED = Object.keys(F.PRINTER)[0];      // BASE: the type to fall back to       // SEEN: the least contrast at which text still shows
// body: the filament it starts with (feet: the printer's first TPU, in black); t: false: carries no text; like: takes that group's color until it gets its own
const GROUPS = [
  { k: 'cabinet', name: 'Cabinet', body: '10105' },
  { k: 'drawer', name: 'Drawers', body: '10604' },
  { k: 'slider', name: 'Sliders', body: '10104' },
  { k: 'label', name: 'Labels', body: '10100' },
  { k: 'handles', name: 'Drawer handles', body: '10604', like: 'drawer', t: false },
  { k: 'carry_handle', name: 'Carry handle', body: '10301', t: false },
  { k: 'ch_dowel', name: 'Handle pins', body: '10102', t: false },
  { k: 'lock_bar', name: 'Lock bar', body: '10200' },
  { k: 'lock_portal', name: 'Lock frame (inside)', body: '10402', t: false },
  { k: 'feet', name: 'Feet', body: null, t: false },
  { k: 'joining', name: 'Joining keys', body: '10401', t: false },
];
const P = (k, g, name, body, text) => ({ k, g, name, body, text });
const PIECES = [
  P('cabinet_side_left', 'cabinet', 'Left Cabinet', '3a3d41', 'f2f2e1'), P('cabinet_side_right', 'cabinet', 'Right Cabinet', '3a3d42', 'f2f2e2'),
  P('cabinet_top', 'cabinet', 'Top Cabinet', '3a3d43', 'f2f2e3'), P('cabinet_bottom', 'cabinet', 'Bottom Cabinet', '3a3d44', 'f2f2e4'), P('cabinet_back', 'cabinet', 'Back Cabinet', '3a3d45', 'f2f2e5'),
  P('drawer_face', 'drawer', 'Front Drawer', '4a5fc1', 'f2f2e6'), P('drawer_side_left', 'drawer', 'Left Drawer', '4a5fc2', 'f2f2e7'), P('drawer_side_right', 'drawer', 'Right Drawer', '4a5fc3', 'f2f2e8'),
  P('drawer_back', 'drawer', 'Back Drawer', '4a5fc4', 'f2f2e9'), P('drawer_floor', 'drawer', 'Bottom Drawer', '4a5fc5', 'f2f2ea'),
  P('slider_left', 'slider', 'Left Slider', 'd9d4c7', '1b1b1b'), P('slider_right', 'slider', 'Right Slider', 'd9d4c8', '1b1b1c'),
  P('labels', 'label', 'Labels', 'f2f2ee', '1b1b1d'), P('handles', 'handles', 'Drawer handles', '4a5fc6'),
  P('carry_handle', 'carry_handle', 'Carry handle', 'e8a33a'), P('ch_dowel', 'ch_dowel', 'Handle pins', '9aa0a6'),
  P('lock_bar', 'lock_bar', 'Lock bar', 'c0392b', 'f2f2eb'), P('lock_portal', 'lock_portal', 'Lock frame', 'e2b13c'),
  P('feet', 'feet', 'Feet', '2c2c2c'), P('joining', 'joining', 'Joining keys', 'e0a030'),
];
const FRONTS = 8;         // the most drawers a cabinet has
for (let n = 0; n < FRONTS; n++) PIECES.push({ ...P('drawer_face_' + n, 'drawer', `Front Drawer ${n + 1}`, '4a5fd' + n, 'f2f1e' + n), of: 'drawer_face', n });
const front = n => 'drawer_face_' + n;
const piece = k => PIECES.find(p => p.k === k), group = k => GROUPS.find(g => g.k === k);
const familyTypes = (bed, fam) => F.typesFor(bed, fam === 'TPU').filter(t => t.family === fam).map(t => t.id);
const typeName = id => F.type(id).name;
const firstTPU = bed => familyTypes(bed, 'TPU')[0];
// a filament the printer has a preset for: this one, or the closest color of the first type of its family (else PLA Basic)
function onPrinter(code, bed) {
  const f = F.get(code);
  if (!bed || F.has(bed, f.type)) return code;
  return F.nearest(f.hex, [familyTypes(bed, f.family)[0] || BASE]).code;
}
// black or white, whichever shows better on it, in the piece's own type or in the first type of its family that has them
function plainText(body, bed) {
  const f = F.get(body), want = contrast(f.hex, '#000000') > contrast(f.hex, '#ffffff') ? '#000000' : '#ffffff', ids = familyTypes(bed || BED, f.family);
  for (const id of [f.type, ...ids]) { const c = F.colorsOf(id).find(x => x.hex === want); if (c) return c.code; }
  return F.nearest(want, ids).code;
}
function textOn(body, text, bed) {
  const b = F.get(body), t = F.get(text);
  return t.family === b.family && contrast(b.hex, t.hex) >= SEEN ? text : plainText(body, bed);
}
const bodyOf = (paint, g, bed) => onPrinter((paint.body || {})[g.k] || (g.like && (paint.body || {})[g.like]) || g.body || F.nearest('#000000', [firstTPU(bed || BED)]).code, bed);
// the filament of a piece ('body') or of the text and symbols on it ('text'); bed: the printer's key (fit.js)
function filament(paint, k, what, bed) {
  const p = piece(k), g = group(p.g), q = paint.piece || {}, own = (q[k] || {})[what] || (p.of && (q[p.of] || {})[what]), T = paint.text || {};
  if (what === 'body') return own ? onPrinter(own, bed) : bodyOf(paint, g, bed);
  return textOn(filament(paint, k, 'body', bed), onPrinter(own || T[g.k] || T.all || TEXT, bed), bed);
}
const color = (paint, k, what, bed) => F.get(filament(paint, k, what, bed)).hex;
// the filament a whole group starts from, for its two swatches
function groupFilament(paint, gk, what, bed) { const b = bodyOf(paint, group(gk), bed), T = paint.text || {}; return what === 'body' ? b : textOn(b, onPrinter(T[gk] || T.all || TEXT, bed), bed); }
const groupColor = (paint, gk, what, bed) => F.get(groupFilament(paint, gk, what, bed)).hex;
// chosen filaments this printer has no preset for: [[chosen, used instead]]
function swapped(paint, bed) {
  const all = new Set([...Object.values(paint.body || {}), ...Object.values(paint.text || {}), ...Object.values(paint.piece || {}).flatMap(q => Object.values(q))]);
  return [...all].map(c => [c, onPrinter(c, bed)]).filter(([a, b]) => a !== b);
}
// which piece a color in the 3D view stands for: {k, what}
const HEX = new Map(PIECES.flatMap(p => [[p.body, { k: p.k, what: 'body' }], ...(p.text ? [[p.text, { k: p.k, what: 'text' }]] : [])]));
const ofHex = hex => HEX.get(hex) || null;
// which piece a printed part (or its second-color body) belongs to
function ofPart(part, own) {            // own: the drawer front it is, when fronts differ
  if (part === 'lock_top_marks') return { k: 'cabinet_top', what: 'text' };
  if (part === 'lock_bar_marks') return { k: 'lock_bar', what: 'text' };
  if (part === 'labels_text') return { k: 'labels', what: 'text' };
  if (part === 'labels_plate') return { k: 'labels', what: 'body' };
  if (part === 'cabinet_bottom_feet' || part === 'tpu_feet') return { k: 'feet', what: 'body' };
  if (/^sbs_/.test(part)) return { k: 'joining', what: 'body' };
  const text = /_jmarks$/.test(part), k = part.replace(/_jmarks$/, '');
  if (!piece(k)) throw new Error(`No color is set for part ${part}`);
  return { k: own || k, what: text ? 'text' : 'body' };
}
// a drawer was taken out or put in: every front keeps its color. from: for each drawer now, which one it was (undefined: a new one)
function moveFronts(paint, from) {
  const o = { ...paint, piece: { ...paint.piece } };
  for (let n = 0; n < FRONTS; n++) delete o.piece[front(n)];
  from.forEach((was, n) => { const q = was === undefined ? null : (paint.piece || {})[front(was)]; if (q) o.piece[front(n)] = q; });
  return o;
}
// drawers whose fronts print alike: [[0, 2], [1]]; ks: the drawers to sort
function sameFronts(paint, ks, bed) {
  const m = new Map();
  for (const k of ks) { const c = filament(paint, front(k), 'body', bed) + filament(paint, front(k), 'text', bed); m.has(c) ? m.get(c).push(k) : m.set(c, [k]); }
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
  const o = { body: {}, text: {}, piece: {} }, obj = v => v && typeof v === 'object' ? v : {}, own = (t, k) => Object.prototype.hasOwnProperty.call(t, k);
  const code = (v, feet) => {
    if (typeof v !== 'string') return null;
    if (/^#[0-9a-f]{6}$/i.test(v)) return F.nearest(v.toLowerCase(), [feet ? firstTPU(bed || BED) : BASE]).code;
    if (own(gone, v)) { const t = F.TYPES.find(x => x.family === gone[v].family) || F.TYPES[0]; v = F.nearest(gone[v].hex, [t.id]).code; }
    return own(F.COLORS, v) && (F.get(v).family === 'TPU') === feet ? v : null;
  };
  const carries = (g, w) => w === 'body' || g.t !== false;
  p = obj(p);
  for (const w of ['body', 'text']) for (const [k, v] of Object.entries(obj(p[w]))) {
    const g = group(k), c = code(v, k === 'feet');
    if (c && ((g && carries(g, w)) || (k === 'all' && w === 'text'))) o[w][k] = c;
  }
  for (const [k, q] of Object.entries(obj(p.piece))) if (piece(k)) for (const w of ['body', 'text']) {
    const c = code(obj(q)[w], k === 'feet');
    if (c && carries(group(piece(k).g), w)) (o.piece[k] = o.piece[k] || {})[w] = c;
  }
  return o;
}
const api = { TEXT, SEEN, FRONTS, GROUPS, PIECES, front, moveFronts, sameFronts, piece, group, filament, color, groupFilament, groupColor, swapped, firstTPU, typeName, ofHex, ofPart, contrast, migrate, clean };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Paint = api;
})(typeof self !== 'undefined' ? self : this);
