// A bin from above, as a drawing: made from its plan (bins_layout.js), so it shows what will be printed. Text in, text out: SVG. Runs in node too.
//   BinsDraw.bin(q, look): the inside of a <g> in mm, y to the back is up (negative), 0 at the front left corner of the bin's squares, not turned
//   BinsDraw.card(q, look): a small picture by itself
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, T = node ? require('./things.js') : root.Things, GU = 42;
const n1 = v => Math.round(v * 10) / 10, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rect = (c, x0, y0, x1, y1, r = 0) => `<rect class="${c}" x="${n1(x0)}" y="${n1(-y1)}" width="${n1(Math.max(0.1, x1 - x0))}" height="${n1(Math.max(0.1, y1 - y0))}"${r ? ` rx="${n1(r)}"` : ''}/>`;
const poly = (c, p) => `<path class="${c}" d="M${p.map(([x, y]) => `${n1(x)} ${n1(-y)}`).join('L')}z"/>`;
const round = (c, x, y, d, sides) => sides === 4 ? rect(c, x - d / 2, y - d / 2, x + d / 2, y + d / 2, d / 8) : sides === 6 ? poly(c, [0, 1, 2, 3, 4, 5].map(i => [x + d / 1.732 * Math.cos((i + 0.5) * Math.PI / 3), y + d / 1.732 * Math.sin((i + 0.5) * Math.PI / 3)])) : `<circle class="${c}" cx="${n1(x)}" cy="${n1(-y)}" r="${n1(d / 2)}"/>`;
function cut(q) {
  const k = q[0];
  if (k === 'quarter') return quarter(q, cut);
  if (k === 'cell' || k === 'slot') return rect('hole', ...q[1], Math.min(q[3], 6));
  if (k === 'hole' || k === 'cup') return round('hole', q[1], q[2], q[3], q[5]);
  if (k === 'cradle') return rect('hole', ...q[1], 3) + q[2].map(([y, t]) => rect('comb', q[1][0], y - t / 2, q[1][2], y + t / 2)).join('');
  if (k === 'lap' || k === 'seat') return rect('hole', q[1][0] - q[2], q[1][1], q[1][2] + q[3], q[1][3], 1.5);
  if (k === 'pegs') return q[3].map(p => round('comb', p[0], p[1], p[2], 4)).join('');
  if (k === 'groove') return rect('hole', q[1] - q[5] / 2, q[2], q[1] + q[5] / 2, q[3], 1);
  if (k === 'ell') return `<path class="line" stroke-width="${n1(q[3])}" d="M${n1(q[1])} ${n1(-(q[2] + q[4] - q[3] / 2))}V${n1(-q[2])}H${n1(q[1] + q[5] - q[3] / 2)}"/>`;
  if (k === 'band' || k === 'poly') return poly('hole', q[1]);
  if (k === 'roll') { const c = Math.min(q[5] / 2, 26); return rect('hole', q[1], q[3] - c, q[2], q[3] + c, 1); }
  return '';
}
const quarter = (q, f) => `<g transform="matrix(0 1 -1 0 0 ${n1(-q[1])})">${f(q[2])}</g>`;      // (as in the model: x, y goes to y, X - x)
const add = q => q[0] === 'quarter' ? quarter(q, add) : q[0] === 'rest' ? rect('comb', q[1], q[3] + q[6] / 2 * Math.tan(q[5] * Math.PI / 180), q[2], q[3] + q[4] + q[6] / 2 * Math.tan(q[5] * Math.PI / 180), 1) : q[0] === 'comb' ? poly('comb', [[q[1], q[3] - q[4] / 2], [q[2], q[3] + q[5] * (q[2] - q[1]) - q[4] / 2], [q[2], q[3] + q[5] * (q[2] - q[1]) + q[4] / 2], [q[1], q[3] + q[4] / 2]]) : rect('comb', q[1], Math.min(q[3], q[3] + q[4] * q[5]), q[2], Math.max(q[3], q[3] + q[4] * q[5]));
function thing(q) {
  const k = q[0];
  if (k === 'box') return rect('thing', ...q[1], 1.5);
  if (k === 'cyl') return round('thing', q[1], q[2], q[4], q[6]);
  if (k === 'ycyl') return rect('thing', q[1] - q[5] / 2, q[2], q[1] + q[5] / 2, q[3], Math.min(q[5] / 3, 3));
  if (k === 'xcyl') return rect('thing', q[1], q[3] - q[5] / 2, q[2], q[3] + q[5] / 2, Math.min(q[5] / 3, 3));
  if (k === 'tilt') return rect('thing', q[1] - q[5] / 2, q[2], q[1] + q[5] / 2, q[3], 1.5);
  return '';
}
const said = t => String(t).replace(/^[a-z]+\|/, '');
// up: how the words stand on the screen (degrees the whole bin is turned)
function words(q, up = 0) {
  const t = said(q[5]); if (!t) return ''; const [a, b] = q[6] ? [q[4], q[3]] : [q[3], q[4]], s = Math.min(b * 0.95, a / (t.length * 0.6), 11); if (s < 1.6) return '';
  let r = -(q[6] || 0); if (((r - up) % 360 + 360) % 360 > 91 && ((r - up) % 360 + 360) % 360 < 269) r += 180;
  return `<text x="${n1(q[0])}" y="${n1(-q[1])}" font-size="${n1(s)}"${r ? ` transform="rotate(${r} ${n1(q[0])} ${n1(-q[1])})"` : ''}>${esc(t)}</text>`;
}
function bin(q, look, up) {
  const b = T.own(q), p = look.plan, W = b.w * GU, D = b.d * GU;
  return rect('block', 0.25, 0.25, W - 0.25, D - 0.25, 3.75) + p[1].map(cut).join('') + p[2].map(add).join('') + p[4].map(thing).join('') + p[3].map(t => words(t, up)).join('');
}
// turned as it stands: into its squares of the drawer, front left corner at 0, 0
function placed(q, look) {
  const b = T.own(q), W = b.w * GU, D = b.d * GU, t = q[5], to = [[0, 0], [D, 0], [W, -D], [0, -W]].map((v, i) => i === 1 ? [D, 0] : v)[t];
  return `<g transform="translate(${to[0]} ${t === 2 ? -D : t === 3 ? -W : 0}) rotate(${-90 * t})">${bin(q, look, 90 * t)}</g>`;
}
const card = (q, look) => { const b = T.own(q), W = b.w * GU, D = b.d * GU; return `<svg class="bn-pic" viewBox="-1 ${-D - 1} ${W + 2} ${D + 2}" aria-hidden="true">${bin(q, look)}</svg>`; };
const api = { bin, placed, card, said, GU };
if (node) module.exports = api; else root.BinsDraw = api;
})(typeof self !== 'undefined' ? self : this);
