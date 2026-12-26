// The outside of the cabinet's back (model/lib/back_code.scad): a QR code that opens the design again, and the project's name and address.
//   BackCode.extra(get, code, paint, bed) -> {setting: value}   what the model needs besides the design's own settings; {} if nothing goes on the back
//       get(setting); code(): the design's code for a link (sharecode.js), without its name and its maker; it goes in as digits (linkmodel.js), which take the least room in a QR code; paint, bed: as in paint.js
//   BackCode.shown(log) -> {what: 'design' | 'project' | 'none', words, dots, mm} | null    what the model says it could fit, from its messages
//   BackCode.hint(get, log, paint, bed) -> text                                         what the page says about it
// The link has the choice back_code in it and never the code itself, so the code on the back changes nothing in the link it shows. Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, QR = node ? require('./qr.js') : root.QR, Paint = node ? require('./paint.js') : root.Paint, Links = node ? require('./linkmodel.js') : root.LinkModel, Filaments = node ? require('./filaments.js') : root.Filaments;
const HOME = 'https://lukevalenty.github.io/gridfinidrawer/';      // also in back_code.scad: bc_url, bc_home
const CLEAR = 3;                          // the least contrast of two colors that a phone reads well (paint.js: contrast)
const BORDER = 8, LEAST = 1.1, SIZES = [60, 80, 110, 150];          // light dots round the code; the least size of a dot; sides of the whole code. Few sizes: another one makes another back
const known = new Map(), rows = t => {
  let r = known.get(t);
  if (!r) { r = ['M', 'L'].map(l => QR.make(t, l).map(x => x.map(Number).join(''))); known.set(t, r); if (known.size > 40) known.delete(known.keys().next().value); }
  return r;
};
const colors = (paint, bed) => ['body', 'text'].map(w => Filaments.get(Paint.filament(paint || {}, 'cabinet_back', w, bed)).hex), light = c => Paint.contrast(c, '#000000');
function extra(get, code, paint, bed) {
  const want = get('back_code') || 'none', o = {};
  if (want === 'none') return o;
  const [body, ink] = colors(paint, bed); if (light(ink) < light(body)) o.back_code_ink = 'dark';
  if (want !== 'code') return o;
  let r; try { r = rows(`${root.Host ? root.Host.open : HOME}#${Links.toDigits(code())}`); } catch (_) { return o; }      // too long for any code: the project's
  const size = SIZES.find(s => s >= (r[1].length + BORDER) * LEAST) || SIZES[SIZES.length - 1];
  o.back_code_rows = r; if (size !== SIZES[0]) o.back_code_size = size;
  return o;
}
function shown(log) {
  for (const l of log || []) { const m = /BACK_CODE (\w+) (\w+) (\d+) ([\d.]+)/.exec(l); if (m) return { what: m[1], words: m[2], dots: +m[3], mm: +m[4] }; }
  return null;
}
function hint(get, log, paint, bed) {
  const want = get('back_code') || 'none', s = shown(log), t = [];
  if (want === 'none') return '';
  if (want === 'link') return s && s.words === 'bare' ? 'This back is too small for the words.' : '';
  if (s && s.what === 'none') return `This back is too small for a QR code${s.words === 'bare' ? '' : s.words === 'name' ? ', so only the name goes on it' : ', so only the name and address go on it'}.`;
  if (s && s.what === 'project') t.push('This back is too small for the code of your design, so the code opens the project page.');
  else t.push('Scan it to open this exact design: for a spare part, or a second cabinet that matches. The code contains your label texts.');
  if (get('joint_marks') !== 'color') t.push('Engraved, a phone reads it by its shadows: in a bright room, not with the phone’s light. A second color works better.');
  else { const [a, b] = colors(paint, bed); if (Paint.contrast(a, b) < CLEAR) t.push('These two colors are too alike for a phone. Pick a lighter or darker one for the text on the Back Cabinet.'); }
  return t.join(' ');
}
const api = { extra, shown, hint, HOME, SIZES };
if (node) module.exports = api; else root.BackCode = api;
})(typeof self !== 'undefined' ? self : this);
