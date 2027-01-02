// The outside of the cabinet's back (model/lib/back_code.scad): a QR code that opens the design again, and the project's name and address.
//   BackCode.extra(get, code, paint, bed) -> {setting: value}   what the model needs besides the design's own settings; {} if the usual address is all
//       get(setting); code(bare): the design's code for a link (sharecode.js), without its name and its maker (bare: and without its theme); it goes in as digits (linkmodel.js), which take the least room in a QR code; paint, bed: as in paint.js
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
// A theme must not make the code finer than what has been printed and scanned (26 December 2026: 37 x 37 dots of 1.26 mm, and 33 x 33 of 1.04 on a small back): full, with the theme, and bare, without it, each as [level M, level L].
// Scanning for sure comes first: a theme that only fits with the weak correction (L) stays out of the code. -> [rows, was it left out]
const SCANNED = 37; let lastLeft = false;
function themed(full, bare) { const most = Math.max(SCANNED, bare[0].length); return full[0].length <= most ? [full, false] : [bare, true]; }
function extra(get, code, paint, bed) {
  const want = get('back_code'), o = {};
  const [body, ink] = colors(paint, bed); if (light(ink) < light(body)) o.back_code_ink = 'dark';
  if (want !== 'code') return o;
  const at = s => rows(`${root.Host ? root.Host.open : HOME}#${Links.toDigits(s)}`); let r, left = false; try { const s = code(), b = code(true); [r, left] = s === b ? [at(s), false] : themed(at(s), at(b)); } catch (_) { return o; }      // too long for any code: the project's
  const size = SIZES.find(s => s >= (r[1].length + BORDER) * LEAST) || SIZES[SIZES.length - 1];
  lastLeft = left; o.back_code_rows = r; if (size !== SIZES[0]) o.back_code_size = size;
  return o;
}
function shown(log) {
  for (const l of log || []) { const m = /BACK_CODE (\w+) (\w+) (\d+) ([\d.]+)/.exec(l); if (m) return { what: m[1], words: m[2], dots: +m[3], mm: +m[4] }; }
  return null;
}
function hint(get, log, paint, bed) {
  const want = get('back_code'), s = shown(log), t = [];
  if (want === 'link') return '';
  if (s && s.what === 'none') return `This back is too small for a QR code${s.words === 'bare' ? '' : ', so only the address goes on it'}.`;
  if (s && s.what === 'project') t.push('This back is too small for the code of your design, so the code opens the project page.');
  else if (lastLeft) t.push('Scan it to open this design without its theme, which does not fit into a code of this size. The link and the project file have the theme: keep one of them for a spare front. The code contains your label texts.');
  else t.push('Scan it to open this exact design: for a spare part, or a second cabinet that matches. The code contains your label texts.');
  if (get('joint_marks') !== 'color') t.push('Engraved, a phone reads it by its shadows: in a bright room, not with the phone’s light. A second color works better.');
  else { const [a, b] = colors(paint, bed); if (Paint.contrast(a, b) < CLEAR) t.push('These two colors are too alike for a phone. Pick a lighter or darker one for the text on the Cabinet Back.'); }
  return t.join(' ');
}
const api = { extra, shown, hint, HOME, SIZES, themed, SCANNED };
if (node) module.exports = api; else root.BackCode = api;
})(typeof self !== 'undefined' ? self : this);
