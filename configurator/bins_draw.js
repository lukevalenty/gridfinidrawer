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
// a hex key from above: its short arm leans, so it looks shorter
const hexkey = (c, q, w) => { const r = q[4] / 2, x = q[1] + q[9] * (q[7] - r) * Math.cos(q[8] * Math.PI / 180), R = Math.min(Math.max(1.5, q[5]) + r, Math.abs(x - q[1])); return `<path class="${c}"${c === 'thing' ? ' style="fill:none;stroke:color-mix(in srgb,var(--accent) 70%,var(--panel))"' : ''} stroke-width="${n1(w)}" d="M${n1(q[1])} ${n1(-(q[2] + q[6] - r))}V${n1(-(q[2] + R))}Q${n1(q[1])} ${n1(-q[2])} ${n1(q[1] + q[9] * R)} ${n1(-q[2])}H${n1(x)}"/>`; };
function cut(q) {
  const k = q[0];
  if (k === 'trough') return rect('hole', ...q[1], Math.min(q[3], 6));
  if (k === 'tunnel') return rect('comb', q[1] - q[4] / 2 - 2, q[2], q[1] + q[4] / 2 + 2, q[3] + 1.5, 2);
  if (k === 'cell' || k === 'slot' || k === 'under') return rect('hole', ...q[1], Math.min(q[3], 6));
  if (k === 'tub') { const b = q[1], a = q[4].map(v => v[0] * 0.8), r = Math.min(q[3], 8); return rect('hole', ...b, r) + rect('hole', b[0] + a[0], b[1] + a[1], b[2] - a[2], b[3] - a[3], r + q[5] * Math.min(...a)); }      // (its floor inside its slopes)
  if (k === 'low' || k === 'grip') return '';
  if (k === 'stand') return round('hole', q[1], q[2], q[3] + 0.4, 0);
  if (k === 'lie') return rect('hole', q[1] - q[4] / 2 - 0.2, q[2], q[1] + q[4] / 2 + 0.2, q[2] + q[5] + 0.6, 0.5) + rect('hole', q[1] - q[6] / 2 - 0.2, q[2] - q[7] - 0.6, q[1] + q[6] / 2 + 0.2, q[2], 0.5);
  if (k === 'shell') { const b = q[1], a = q[3], r = Math.min(9, (b[2] - b[0]) / 3), m = (b[0] + b[2]) / 2, y0 = b[1] + a[1] * 0.35, y1 = b[3] - a[3] * 0.7, o = []; if (q[5] > 0) for (let i = -9; i < 9; i++) { const x = m + (i + 0.5) * q[6]; if (x > b[0] + a[0] && x < b[2] - a[2]) o.push(`<path class="line" stroke-width="0.6" d="M${n1(x)} ${n1(-y0)}V${n1(-y1)}"/>`); } return rect('hole', ...b, r) + rect('hole', b[0] + a[0] * 0.7, y0, b[2] - a[2] * 0.7, y1, 5) + o.join(''); }      // (a bowl: its floor, and the waves up to its front)
  if (k === 'clear') return rect('hole', q[1][0] + 0.8, q[1][1] + 0.8, q[1][2] - 0.8, q[1][3] - 0.8, q[2]);
  if (k === 'stand') return round('hole', q[1], q[2], q[3] + 0.4, 0);
  if (k === 'hold') return round('hole', q[1], q[2], q[3] + 0.4, 0);
  if (k === 'lie') return rect('hole', q[1] - q[4] / 2 - 0.2, q[2], q[1] + q[4] / 2 + 0.2, q[2] + q[5] + 0.6, 0.5) + rect('hole', q[1] - q[6] / 2 - 0.2, q[2] - q[7] - 0.6, q[1] + q[6] / 2 + 0.2, q[2], 0.5);
  if (k === 'hole' || k === 'cup') return round('hole', q[1], q[2], q[3], q[5]);
  if (k === 'quarter') return quarter(q, cut);
  if (k === 'lap' || k === 'seat') return rect('hole', q[1][0] - q[2], q[1][1], q[1][2] + q[3], q[1][3], 1.5);
  if (k === 'cradle') return rect('hole', ...q[1], 3) + q[2].map(([y, t]) => rect('comb', q[1][0], y - t / 2, q[1][2], y + t / 2)).join('');
  if (k === 'bars') return q[3].map(([a, b]) => rect('comb', a, q[2], b, q[1][3], 5)).join('');
  if (k === 'nuts') return q[3].map(p => round('comb', p[0], p[1], p[5] ? p[6] + 3 : p[2], 0)).join('');
  if (k === 'pegs') return q[3].map(p => round('comb', p[0], p[1], p[2], 4)).join('');
  if (k === 'groove') return rect('hole', q[1] - q[5] / 2, q[2], q[1] + q[5] / 2, q[3], 1);
  if (k === 'ell') return `<path class="line" stroke-width="${n1(q[3])}" d="M${n1(q[1])} ${n1(-(q[2] + q[4] - q[3] / 2))}V${n1(-q[2])}H${n1(q[1] + q[5] - q[3] / 2)}"/>`;
  if (k === 'key') return hexkey('line', q, q[4] + 1);
  if (k === 'band' || k === 'poly') return poly('hole', q[1]);
  if (k === 'roll') { const c = Math.min(q[5] / 2, 26); return rect('hole', q[1], q[3] - c, q[2], q[3] + c, 1); }
  return '';
}
// what stands in a wrench bin: racks, steps with their label ledges, low walls. Marks and pads are not drawn
const stands = { picture: () => '', landing: () => '', wave: q => add(['comb', ...q.slice(1)]), fence: q => q[1].map(s => rect('comb', s[0], s[2] - 1.6, s[1], s[2])).join(''), edge: q => rect('comb', q[1], q[3], q[2], q[3] + q[4]), ramp: () => '', mark: () => '', pad: () => '', wall: q => q[1].slice(1).map((b, i) => rect('comb', Math.min(q[1][i][0], b[0]), Math.min(q[1][i][1], b[1]) - q[2] / 2, Math.max(q[1][i][0], b[0]), Math.max(q[1][i][1], b[1]) + q[2] / 2)).join(''),
  steps: q => q[1].map(([x0, x1, y]) => rect('comb', x0, y - q[3] - q[4], x1, y)).join(''), rack: q => add(['comb', ...q.slice(1)]) };
const quarter = (q, f) => `<g transform="matrix(0 1 -1 0 0 ${n1(-q[1])})">${f(q[2])}</g>`;      // (as in the model: x, y goes to y, X - x)
const late = c => c[0] === 'lie' || c[0] === 'stand' || c[0] === 'hold';      // cut into the ledges
const turned = (x, y, a, svg) => a ? `<g transform="rotate(${n1(-a)} ${n1(x)} ${n1(-y)})">${svg}</g>` : svg;      // (to the left, about a point of the bin)
const sheath = ([, x, y, a, , b, e, w, h]) => turned(x, y, a, rect('comb', x - h / 2 - 1.2, y + b - 25, x + h / 2 + 1.2, y + b + 2, 1) + rect('comb', x - w / 2 - 1.2, y + b, x + w / 2 + 1.2, y + e + 1.2, 2));
const nest = q => q[1].map(([p]) => `<path class="comb" style="stroke-width:5;stroke-linejoin:round" d="M${p.map(([x, y]) => `${n1(x)} ${n1(-y)}`).join('L')}z"/>`).join('') + q[1].map(([p]) => poly('block', p)).join('')
  + q[2].map(([c, h, r, t]) => `<g transform="translate(${n1(c[0])} ${n1(-c[1])}) rotate(${-t})">${rect('hole', -r, -h * 0.7, r, h * 0.7, 2)}</g>`).join('');      // walls that follow things, open where a hand comes in
const add = q => stands[q[0]] ? stands[q[0]](q) : q[0] === 'quarter' ? quarter(q, add) : q[0] === 'rest' ? rect('comb', q[1], q[3] + q[6] / 2 * Math.tan(q[5] * Math.PI / 180), q[2], q[3] + q[4] + q[6] / 2 * Math.tan(q[5] * Math.PI / 180), 1) : q[0] === 'shadow' ? '' : q[0] === 'cradle' ? rect('comb', q[1], q[3] - q[4] / 2, q[2], q[3] + q[4] / 2, 2) : q[0] === 'tip' ? rect('comb', q[1], Math.min(q[3], q[5]), q[2], Math.max(q[3], q[5]), 2) : q[0] === 'slope' ? rect('comb', q[1], q[3], q[2], q[3] + q[5]) : q[0] === 'kerb' ? rect('comb', q[1], q[3] - 0.8, q[2], q[3] + 0.8) : q[0] === 'sheath' ? sheath(q) : q[0] === 'seat' ? turned(q[1], q[2], q[3], rect('comb', q[1] - q[5] / 2 - 1.8, q[2] - 2, q[1] + q[5] / 2 + 1.8, q[2] + 13, 1)) : q[0] === 'flag' ? turned(q[1], q[2], q[3], rect('comb', q[1] + q[4] - Math.max(q[6], 0), q[2] + q[5], q[1] + q[4] - Math.min(q[6], 0), q[2] + q[5] + q[7], 2)) : q[0] === 'bar' ? rect('comb', q[1], q[3] - q[4], q[2], q[3] + q[4], 1) : q[0] === 'side' ? rect('comb', q[3] - q[4], q[1], q[3], q[2]) : q[0] === 'nest' ? nest(q) : q[0] === 'block' ? rect('comb', q[1] + 0.6, q[2], q[3], q[4] - 0.6) : q[0] === 'hub' ? round('comb', q[1], q[2], q[3], 0) + round('hole', q[1], q[2], q[3] - 3, 0) : q[0] === 'shelf' ? rect('comb', q[1], Math.min(q[3], q[3] + q[4] * q[5]), q[2], Math.max(q[3], q[3] + q[4] * q[5])) : q[0] === 'rail' ? rect('comb', q[1], q[3] - q[4] / 2, q[2], q[3] + q[4] / 2, 0.5) : q[0] === 'post' ? round('comb', q[1], q[2], q[3], 0) : q[0] === 'fin' ? (q[1] === 'x' ? rect('comb', q[2], q[4] - q[5] / 2, q[3], q[4] + q[5] / 2, 0.5) : rect('comb', q[4] - q[5] / 2, q[2], q[4] + q[5] / 2, q[3], 0.5)) : q[0] === 'ring' || q[0] === 'arcs' ? `<circle class="comb" cx="${n1(q[1])}" cy="${n1(-q[2])}" r="${n1(q[3] / 2 + q[4])}"/>` : q[0] === 'comb' ? poly('comb', [[q[1], q[3] - q[4] / 2], [q[2], q[3] + q[5] * (q[2] - q[1]) - q[4] / 2], [q[2], q[3] + q[5] * (q[2] - q[1]) + q[4] / 2], [q[1], q[3] + q[4] / 2]]) : rect('comb', q[1], Math.min(q[3], q[3] + q[4] * q[5]), q[2], Math.max(q[3], q[3] + q[4] * q[5]));
function thing(q) {
  const k = q[0];
  if (k === 'box') return rect('thing', ...q[1], 1.5);
  if (k === 'cyl') return round('thing', q[1], q[2], q[4], q[6]) + (q[7] ? round('hole', q[1], q[2], q[7], 0) : '');
  if (k === 'ycyl') return rect('thing', q[1] - q[5] / 2, q[2], q[1] + q[5] / 2, q[3], Math.min(q[5] / 3, 3));
  if (k === 'poly') return poly('thing', q[1]);
  if (k === 'xcyl') return rect('thing', q[1], q[3] - q[5] / 2, q[2], q[3] + q[5] / 2, Math.min(q[5] / 3, 3));
  if (k === 'lkey') return hexkey('thing', q, q[4]);
  if (k === 'poly') return poly('thing', q[1]);
  if (k === 'rod') return rect('thing', q[1] - q[6] / 2, Math.min(q[2], q[4]), q[1] + q[6] / 2, Math.max(q[2], q[4]), Math.min(q[6] / 3, 3));
  if (k === 'tilt') return turned(q[1], q[2], q[9], rect('thing', q[1] - q[5] / 2, q[2], q[1] + q[5] / 2, q[3], 1.5));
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
  return rect('block', 0.25, 0.25, W - 0.25, D - 0.25, 3.75) + p[1].filter(c => !late(c)).map(cut).join('') + p[2].map(add).join('') + p[1].filter(late).map(cut).join('') + p[4].map(thing).join('') + p[3].map(t => words(t, up)).join('');
}
// turned as it stands: into its squares of the drawer, front left corner at 0, 0
function placed(q, look) {
  const b = T.own(q), W = b.w * GU, D = b.d * GU, t = q[5], to = [[0, 0], [D, 0], [W, -D], [0, -W]].map((v, i) => i === 1 ? [D, 0] : v)[t];
  return `<g transform="translate(${to[0]} ${t === 2 ? -D : t === 3 ? -W : 0}) rotate(${-90 * t})">${bin(q, look, 90 * t)}</g>`;
}
const card = (q, look, stands) => { const b = T.own(q), t = stands ? q[5] : 0, [w, d] = t % 2 ? [b.d, b.w] : [b.w, b.d], W = w * GU, D = d * GU; return `<svg class="bn-pic" viewBox="-1 ${-D - 1} ${W + 2} ${D + 2}" aria-hidden="true">${t ? placed(q, look) : bin(q, look)}</svg>`; };      // (stands: turned as it is in the drawer)
const api = { bin, placed, card, said, GU };
if (node) module.exports = api; else root.BinsDraw = api;
})(typeof self !== 'undefined' ? self : this);
