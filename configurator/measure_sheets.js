// The sheets that measure a drawer: four cards with a marker each, that are pushed into the corners of the drawer, and a page for the free height. Here is where everything lies on them,
// and how they are drawn: as pictures (SVG) and as a PDF to print. measure_photo.js finds the cards in a photo. The same markers can be 3D printed: model/drawer_markers.scad.
//   MeasureSheets.pdf('a4' | 'letter') -> Uint8Array     MeasureSheets.svg(paper, page) -> text     MeasureSheets.CARDS: { number of the marker: card }
// Why cards of ONE page: the page is cut once down the middle and once across. A cut that is a little off makes the left card wider and the right one narrower by the same amount,
// and these two always go to opposite walls. So the cut need not be exact. And the outer edges of the page, which nobody cuts, tell how big the printer really printed.
// A plain script: a global `MeasureSheets` in the page and in a worker, module.exports in node.
(function (root) {
'use strict';
const PAPER = { a4: [210, 297], letter: [215.9, 279.4] }, SIDE = 70, FIELD = SIDE / 7;
// the markers 49 to 60: like those of the floor (skills/organize-from-photos/scripts/markers.mjs, 1 to 48), every two differ in 8 fields or more, however they are turned
const FIRST = 49, CODES = [9440937, 20499484, 16718056, 30643868, 30102656, 2010964, 17411280, 13538160, 3217788, 13770212, 12003133, 21442808];
const white = (id, x, y) => x > 0 && y > 0 && x < 6 && y < 6 && !!(CODES[id - FIRST] >> ((y - 1) * 5 + x - 1) & 1);      // field x from the left, y from the top, of 7 x 7
// where a card goes. sx, sy: on which side of its corner the card lies, x to the right, y to the front (down on the page and in the picture from above)
const PLACES = [{ n: 1, name: 'front left', sx: 1, sy: -1 }, { n: 2, name: 'front right', sx: -1, sy: -1 }, { n: 3, name: 'back left', sx: 1, sy: 1 }, { n: 4, name: 'back right', sx: -1, sy: 1 }];
// gap: from the walls to the black square. dots: middles of the small crosses, from the corner. tip: so much may be cut off (or is) at the corner
const DOTS = [[12, 88], [49, 88], [86, 88], [12, 123], [49, 123], [86, 123], [88, 14], [88, 49]], DOT = 4.5;
const KINDS = { a4: { gap: 9, tip: 6, dots: DOTS, paper: 'a4' }, letter: { gap: 9, tip: 6, dots: DOTS, paper: 'letter' }, solid: { gap: 4, tip: 5, dots: [], paper: null } };
const CARDS = {}; ['a4', 'letter', 'solid'].forEach((kind, k) => PLACES.forEach((p, i) => { CARDS[FIRST + 4 * k + i] = { ...p, ...KINDS[kind], id: FIRST + 4 * k + i, kind }; }));
const cardSize = c => c.paper ? PAPER[c.paper].map(v => v / 2) : [SIDE + 2 * c.gap, SIDE + 2 * c.gap];
// the marker's top left corner, seen from the corner of the card
const markerAt = c => [c.sx > 0 ? c.gap : -c.gap - SIDE, c.sy > 0 ? c.gap : -c.gap - SIDE];

// ---------------------------------------------------------------- the page for the height
// A strip folded three times into a ramp. The numbers on it are heights over the floor of the drawer: it is pushed under the lowest edge until it touches. mm from the top of the page
const RAMP = { x: 8, w: 92, toe: 12, slope: 140, post: 104 }, RULER = { x: 112, w: 40 }; RAMP.top = RAMP.toe + RAMP.slope; RAMP.foot = RAMP.top + RAMP.post; RAMP.sin = RAMP.post / RAMP.slope;

// ---------------------------------------------------------------- drawing: a list of [what, ...], in mm
function marker(id, x, y) { const o = [['rect', x, y, SIDE, SIDE, '#000']]; for (let j = 1; j < 6; j++) for (let i = 1; i < 6; i++) if (white(id, i, j)) { let e = i; while (white(id, e + 1, j)) e++; o.push(['rect', x + i * FIELD, y + j * FIELD, (e - i + 1) * FIELD, FIELD, '#fff']); for (let k = i; k <= e; k++) if (j < 5 && white(id, k, j + 1)) o.push(['rect', x + k * FIELD, y + (j + 0.9) * FIELD, FIELD, FIELD * 0.2, '#fff']); i = e; } return o; }      // (white fields overlap: no hairline between them)
function drawerIcon(x, y, w, h, p) { const s = h * 0.42; const cx = p.sx > 0 ? x : x + w, cy = p.sy > 0 ? y : y + h; return [['rect', x, y, w, h, null, '#000', 0.5], ['line', x + w * 0.35, y + h + 1.6, x + w * 0.65, y + h + 1.6, 1.1], ['poly', [[cx, cy], [cx + p.sx * s, cy], [cx + p.sx * s, cy + p.sy * s], [cx, cy + p.sy * s]], '#000']]; }
function cards(paper) {
  const [W, H] = PAPER[paper], X = W / 2, Y = H / 2, o = [];
  for (const c of Object.values(CARDS)) if (c.kind === paper) {
    const at = (u, v) => [X + c.sx * u, Y + c.sy * v], [mx, my] = markerAt(c); o.push(...marker(c.id, X + mx, Y + my));
    for (const [u, v] of c.dots) { const [x, y] = at(u, v); o.push(['rect', x - DOT, y - DOT, DOT, DOT, '#000'], ['rect', x, y, DOT, DOT, '#000']); }
    o.push(['poly', [at(0, 0), at(5, 0), at(0, 5)], '#000']);
    // the words lie between the crosses, always upright
    const x0 = Math.min(at(8, 0)[0], at(91, 0)[0]), top = Math.min(at(0, 94)[1], at(0, 117)[1]);
    o.push(['text', x0, top + 11.5, 15, String(c.n), true], ['text', x0 + 13, top + 5.6, 6.2, c.name[0].toUpperCase() + c.name.slice(1), true], ['text', x0 + 13, top + 11, 2.9, 'The black tip goes into this corner.'], ...drawerIcon(x0 + 68, top + 0.5, 14, 10, c));
    const l0 = x0 - 0.8, ly = top + 19.5; o.push(['line', l0, ly, l0 + 85.6, ly, 0.35], ['line', l0, ly - 2.5, l0, ly + 1.5, 0.35], ['line', l0 + 85.6, ly - 2.5, l0 + 85.6, ly + 1.5, 0.35], ['text', l0 + 42.8, ly - 1.2, 2.6, 'A bank card is exactly as long as this line, if printed at 100 %', false, 'middle']);
  }
  o.push(['line', X, 4, X, H - 4, 0.15], ['line', 4, Y, W - 4, Y, 0.15]); return o;
}
function height(paper) {
  const [W, H] = PAPER[paper], o = [], R = RAMP, x0 = R.x, x1 = R.x + R.w, y = h => R.top - (R.slope - h / R.sin), cut = x => o.push(['line', x, 4, x, H - 4, 0.15]), fold = (v, a, b, t) => { o.push(['dash', a, v, b, v, 0.3]); if (t) o.push(['text', b - 2, v + 3.4, 2.6, t, false, 'end']); };
  // ramp: y grows from the toe to the top edge
  for (let h = 15; h <= 98; h++) { const v = y(h), L = h % 10 === 0 ? 16 : h % 5 === 0 ? 11 : 6; o.push(['line', x0 + 3, v, x0 + 3 + L, v, h % 5 ? 0.18 : 0.35], ['line', x1 - 3 - L, v, x1 - 3, v, h % 5 ? 0.18 : 0.35]); if (h % 10 === 0) { o.push(['line', x0 + 22, v, x1 - 22, v, 0.35]); for (const x of [x0 + 26, x1 - 26]) o.push(['text', x, v + 5.6, 6.4, String(h), true, 'middle']); } else if (h % 5 === 0) for (const x of [x0 + 18, x1 - 18]) o.push(['text', x, v + 1.2, 3.2, String(h), false, 'middle']); }
  fold(R.toe, x0, x1, 'Fold down'); fold(R.top, x0, x1, 'Fold down'); fold(R.foot, x0, x1, 'Fold in');
  const m = (x0 + x1) / 2, t0 = R.top + 16; o.push(['text', m, t0, 5.6, 'Ramp for the free height', true, 'middle']);
  ['Stand it in the drawer, this side toward you.', 'Push it under the furniture until', 'the ramp touches the lowest edge.', 'Read the number where it touches: that is how high', 'the edge is above the drawer floor, in millimeters.', 'More than 95? Take the ruler strip.'].forEach((t, i) => o.push(['text', m, t0 + 10 + 6.2 * i, 3.7, t, false, 'middle']));
  // seen from the side: why the numbers are on the slope
  { const F = 250, L = (a, b, c, d, w) => o.push(['line', a, b, c, d, w]), q = 60, v = F - (q - 38) * 28 / 36; L(38, F, 74, F - 28, 0.8); L(74, F - 28, 74, F, 0.8); for (let i = 1; i < 9; i++) { const x = 38 + i * 4, y = F - i * 28 / 9; L(x, y, x + 1.8, y + 2.3, 0.3); } o.push(['rect', 34, v - 12, q - 34, 12, null, '#000', 0.4], ['text', 47, v - 4.8, 3.2, 'furniture', false, 'middle']); L(20, F, 88, F, 0.7); L(88, F, 88, F - 14, 0.7);
    L(30, v, 30, F, 0.35); L(28, v, 34, v, 0.35); L(28.8, v + 2, 30, v, 0.35); L(31.2, v + 2, 30, v, 0.35); L(28.8, F - 2, 30, F, 0.35); L(31.2, F - 2, 30, F, 0.35); o.push(['text', 27, v + 8, 3.2, 'free', false, 'end'], ['text', 27, v + 12, 3.2, 'height', false, 'end'], ['rect', q - 1, v - 1, 2, 2, '#000'], ['text', 67, F - 32.4, 3.7, 'Read here', true]); L(q, v, 66, F - 33, 0.35); }
  // the ruler: stands against the lowest edge, for high drawers
  const a = RULER.x, b = a + RULER.w; cut(x1 + 6); cut(b); for (let h = 0; h <= 238; h++) { const v = R.foot - h, L = h % 10 === 0 ? 13 : h % 5 === 0 ? 8 : 5, q = x1 + 6; if (h) o.push(['line', q, v, q + L, v, h % 5 ? 0.18 : 0.35]); if (h % 10 === 0 && h) o.push(['text', q + 15, v + 1.7, 4.8, String(h), true]); }
  fold(R.foot, x1 + 6, b, 'Fold back'); [['Ruler for high drawers.', true], ['Stand it on the floor of the drawer,', false], ['against the lowest edge. Read there.', false]].forEach(([t, f], i) => o.push(['turned', b - 4 - 0 - (2 - i) * 5, R.foot - 30, 3.5, t, f]));
  // what to do
  const T = b + 6; [['Measure a drawer', 5.2, true], ['', 3], ['1. Cut the other', 3.5, true], ['page along both', 3.5, true], ['lines: four cards.', 3.5, true], ['It need not be exact.', 3.1], ['', 2], ['2. Lay each card', 3.5, true], ['into its corner of', 3.5, true], ['the empty drawer.', 3.5, true], ['Push it against both', 3.1], ['walls. Flat, not bent.', 3.1], ['If the corner is round,', 3.1], ['cut the black tip off.', 3.1], ['If something sticks in', 3.1], ['higher up, push the', 3.1], ['card only below it.', 3.1], ['', 2], ['3. Take a picture', 3.5, true], ['from straight above,', 3.5, true], ['with all four cards.', 3.5, true], ['One picture', 3.1], ['is enough.', 3.1], ['', 2], ['4. Free height:', 3.5, true], ['cut the ramp out, fold', 3.1], ['it, push it under.', 3.1], ['', 2], ['Print at 100 %. If the', 3.1], ['printer makes it', 3.1], ['smaller, the picture', 3.1], ['shows that. For the', 3.1], ['height, too.', 3.1]].reduce((v, [t, s, f]) => { v += s * 1.36; if (t) o.push(['text', T, v, s, t, !!f]); return v; }, 14);
  return o;
}
const pages = paper => [cards(paper), height(paper)];

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function svg(paper, page) {
  const [W, H] = PAPER[paper], q = v => +v.toFixed(3), draw = { rect: (x, y, w, h, f, s, l) => `<rect x="${q(x)}" y="${q(y)}" width="${q(w)}" height="${q(h)}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${l}"` : ''}/>`, poly: (p, f) => `<path d="M${p.map(a => a.map(q).join(' ')).join('L')}Z" fill="${f}"/>`, line: (a, b, c, d, w) => `<path d="M${q(a)} ${q(b)}L${q(c)} ${q(d)}" stroke="#000" stroke-width="${w}"/>`, dash: (a, b, c, d, w) => `<path d="M${q(a)} ${q(b)}L${q(c)} ${q(d)}" stroke="#000" stroke-width="${w}" stroke-dasharray="3 2"/>`,
    text: (x, y, s, t, b, a) => `<text x="${q(x)}" y="${q(y)}" font-size="${s}"${b ? ' font-weight="700"' : ''}${a ? ` text-anchor="${a}"` : ''}>${esc(t)}</text>`, turned: (x, y, s, t, b) => `<text transform="translate(${q(x)} ${q(y)}) rotate(-90)" font-size="${s}"${b ? ' font-weight="700"' : ''}>${esc(t)}</text>` };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Arial,Helvetica,sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${pages(paper)[page].map(([k, ...a]) => draw[k](...a)).join('')}</svg>`;
}
// widths of the letters of Helvetica and Helvetica-Bold, space to z, in thousandths
const PLAIN = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500'.split(' ').map(Number), BOLD = '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500'.split(' ').map(Number);
function pdf(paper) {
  const [W, H] = PAPER[paper], K = 72 / 25.4, n = v => String(+(v * K).toFixed(3)), Y = v => n(H - v), rgb = h => h === '#fff' ? '1' : '0', wide = (t, s, b) => [...t].reduce((a, c) => a + (b ? BOLD : PLAIN)[c.charCodeAt(0) - 32], 0) * s / 1000, safe = t => t.replace(/[\\()]/g, '\\$&');
  const draw = { rect: (x, y, w, h, f, s, l) => f ? `${rgb(f)} g ${n(x)} ${Y(y + h)} ${n(w)} ${n(h)} re f` : `0 G ${n(l)} w ${n(x)} ${Y(y + h)} ${n(w)} ${n(h)} re S`, poly: p => `0 g ${p.map(([x, y], i) => `${n(x)} ${Y(y)} ${i ? 'l' : 'm'}`).join(' ')} f`, line: (a, b, c, d, w) => `0 G ${n(w)} w ${n(a)} ${Y(b)} m ${n(c)} ${Y(d)} l S`, dash: (a, b, c, d, w) => `0 G [${n(3)} ${n(2)}] 0 d ${n(w)} w ${n(a)} ${Y(b)} m ${n(c)} ${Y(d)} l S [] 0 d`,
    text: (x, y, s, t, b, a) => `0 g BT /${b ? 'B' : 'R'} ${n(s)} Tf ${n(x - (a === 'middle' ? wide(t, s, b) / 2 : a === 'end' ? wide(t, s, b) : 0))} ${Y(y)} Td (${safe(t)}) Tj ET`, turned: (x, y, s, t, b) => `0 g BT /${b ? 'B' : 'R'} ${n(s)} Tf 0 1 -1 0 ${n(x)} ${Y(y)} Tm (${safe(t)}) Tj ET` };
  const obj = [], P = pages(paper); obj[1] = `<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None /Duplex /Simplex >> >>`; obj[2] = `<< /Type /Pages /Count ${P.length} /Kids [${P.map((_, i) => `${5 + 2 * i} 0 R`).join(' ')}] >>`; ['Helvetica', 'Helvetica-Bold'].forEach((f, i) => { obj[3 + i] = `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`; });
  P.forEach((l, i) => { const s = l.map(([k, ...a]) => draw[k](...a)).join('\n'); obj[5 + 2 * i] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(W)} ${n(H)}] /Resources << /Font << /R 3 0 R /B 4 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`; obj[6 + 2 * i] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`; });
  const end = obj.length; obj.push('<< /Title (Measure a drawer) /Creator (GridfiniDrawer) >>'); let o = '%PDF-1.4\n'; const at = []; obj.forEach((b, i) => { at[i] = o.length; o += `${i} 0 obj\n${b}\nendobj\n`; });
  const x = o.length; o += `xref\n0 ${obj.length}\n0000000000 65535 f \n${at.slice(1).map(a => `${String(a).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${obj.length} /Root 1 0 R /Info ${end} 0 R >>\nstartxref\n${x}\n%%EOF\n`; const b = new Uint8Array(o.length); for (let i = 0; i < o.length; i++) b[i] = o.charCodeAt(i); return b;
}
// ---------------------------------------------------------------- the pieces to 3D print, as the files of a 3MF. data: drawer_pieces.json (made from model/drawer_markers.scad): { flush: [{ name, white, black }], raised: [{ name, white }] }, meshes as binary STL in base64
function pieces({ Plater, Filaments, bed, profile, data, raised }) {
  const mesh = (t, at) => Plater.parseSTL(typeof Buffer !== 'undefined' ? new Uint8Array(Buffer.from(t, 'base64')) : Uint8Array.from(atob(t), c => c.charCodeAt(0)), at), objects = (raised ? data.raised : data.flush).map(o => { const m = mesh(o.white); return { name: o.name, mesh: m, extruder: 1, subs: o.black ? [{ name: 'black', mesh: mesh(o.black, m.centre), extruder: 2 }] : [] }; });
  const room = raised ? 0 : 45, R = Plater.packFor(objects.map((o, i) => ({ w: o.mesh.size[0], d: o.mesh.size[1], ref: i })), { ...bed, d: bed.d - room }, { tries: 200 });
  return Plater.build3MF({ objects, instances: R.plates.flatMap((p, k) => p.map(s => ({ obj: s.ref, plate: k, x: s.x, y: s.y, rot: s.rot }))), plates: R.plates.map((_, i) => ({ name: `Drawer pieces ${i + 1}` })), bed, title: 'Pieces that measure a drawer', description: 'Not test-printed yet', project: profile ? Plater.projectSettings(profile, raised ? [Filaments.get('10101')] : [Filaments.get('10100'), Filaments.get('10101')], R.plates.map(() => raised ? [15, 15] : [bed.w / 2 - 30, bed.d - 45])) : undefined });
}
const api = { PAPER, pieces, SIDE, FIELD, FIRST, CODES, PLACES, KINDS, CARDS, DOT, RAMP, RULER, white, cardSize, markerAt, pages, svg, pdf };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MeasureSheets = api;
})(typeof self !== 'undefined' ? self : this);
