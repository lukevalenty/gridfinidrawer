// Pictures on a cabinet (art.js): what comes out can be printed, neighbors fit each other exactly, and the colors, the parts of a print file and links take them as they should.
//   node configurator/tests/art_test.js        No page, no engine
'use strict';
const A = require('../art.js'), Paint = require('../paint.js'), Plater = require('../plater.js'), S = require('../sharecode.js'), { U, defs } = require('./designs.js'), J = JSON.stringify;
let bad = 0, all = 0; const ok = (name, v, more = '') => { all++; if (!v) { bad++; console.error(`BAD  ${name}  ${more}`); } };
const img = (w, h, f) => { const data = new Uint8ClampedArray(4 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(f(x, y), 4 * (y * w + x)); return { w, h, data }; };
// pictures with everything that is hard to print: a soft photo with grain, hair lines, crumbs, pixel art with corners that only touch
let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const P = {
  photo: img(600, 480, (x, y) => { const g = (rnd() - 0.5) * 50, h = 240 + 70 * Math.sin(x / 90); return y < h ? [90 + y / 3 + g, 110 + g, 190 - y / 4 + g, 255] : [190 - (y - h) / 3 + g, 110 + g, 70 + g, 255]; }),
  lines: img(600, 480, (x, y) => (Math.abs(y - 240 - 100 * Math.sin(x / 50)) < 1.5 || x % 97 < 2 || (x - 300) ** 2 + (y - 100) ** 2 < 1500) ? [20, 20, 20, 255] : [250, 250, 248, 255]),
  pixels: img(24, 20, (x, y) => [[20, 30, 70], [240, 190, 60], [200, 50, 50], [240, 240, 230]][(x * 7 + y * 5 + (x >> 2) * (y >> 2)) % 4].concat(255)),
  open: img(300, 300, (x, y) => (x - 150) ** 2 + (y - 150) ** 2 < 12000 ? [200, 40, 50, 255] : [0, 0, 0, 0]),
};
const get = o => k => k in o ? o[k] : U.def[k], F = A.faces(get({ grid_width: 4, grid_depth: 4, num_drawers: 3, bin_units: 6 }), U);
ok('the faces of a cabinet', F.fronts.faces.length === 3 && Math.abs(F.fronts.faces[1].h - 55) < 0.01 && Math.abs(F.fronts.w - 201.1) < 0.01 && Math.abs(F.left.w - 183.15) < 0.01, J(F.fronts));
ok('a drawer that prints standing up has none', !A.faces(get({ grid_width: 4, grid_depth: 4, num_drawers: 2, drawer_bin_units: ['one layer', 'one layer'] }), U).fronts);
// the narrowest place of every color: a line of cells across it, in each direction, between two others
function check(name, l, im, f, surface) {
  const m = A.raster(l, im, f, { surface, tones: A.tones(im) }), least = A.leastOf(l, f), t = A.trace(m, l.how !== 'pixels'), edge = m.w * m.cell * m.h * m.cell; let sum = 0, thin = 0;
  for (let k = 0; k < m.n; k++) { const on = new Uint8Array(m.w * m.h); for (let i = 0; i < on.length; i++) on[i] = m.L[i] === k ? 1 : 0; for (const c of A.parts(on, m.w, m.h)[1]) { const inner = new Uint8Array(on.length).fill(1); for (const i of c) inner[i] = 0; const d = A.near(inner, m.w, m.h).d; let wide = 0; for (const i of c) wide = Math.max(wide, d[i]); if ((2 * Math.sqrt(wide) - 1) * m.cell < least.wide - 1.5 * m.cell && c.length * m.cell * m.cell > 0.2) thin++; } }
  ok(`${name}: nothing too narrow`, thin === 0, `${thin} places`);
  for (let k = 0; k < m.n; k++) for (const p of t.loops(v => v === k)) { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } sum += a / 2; }
  ok(`${name}: the colors fill the face, without gap or overlap`, Math.abs(Math.abs(sum) - edge) < 1e-3 * edge, `${Math.abs(sum).toFixed(2)} of ${edge.toFixed(2)}`); return { m, t };
}
for (const [n, how] of [['photo', 'poster'], ['lines', 'lines'], ['pixels', 'pixels'], ['open', 'poster'], ['photo', 'relief']]) for (const on of ['fronts', 'right']) {
  if (how === 'relief' && on !== 'fronts') continue; const im = P[n], sf = F[on], l = { pic: 'x', on, x: sf.w / 2, y: sf.h / 2, w: sf.w * 1.1, how, n: 4, src: A.palette(im, 4).list.map(c => c.hex) }; for (const f of sf.faces.slice(0, 2)) check(`${n} as ${how} on ${f.key}`, l, im, f, sf);
}
// pixel art stays squares: every corner lies on the grid of its pixels
{ const im = P.pixels, l = { pic: 'x', on: 'fronts', x: 100, y: 80, w: 240, how: 'pixels', n: 4, src: A.palette(im, 4).list.map(c => c.hex) }, f = F.fronts.faces[1], t = A.trace(A.raster(l, im, f, { surface: F.fronts }), false), px = 10, off = []; for (const a of t.arcs) if (a.l !== 255 && a.r !== 255) for (const [x, y] of a.p) { const u = (x - (100 - 120)) / px, v = (y - (80 - 100)) / px; if (Math.min(Math.abs(u - Math.round(u)), 1) > 0.05 && Math.abs(v - Math.round(v)) > 0.05) off.push([x, y]); } ok('pixel art keeps its squares', off.length < 12, `${off.length} corners off the grid`); ok('and is known as pixel art', A.suits(im) === 'pixels' && A.suits(P.lines) === 'lines' && A.suits(P.photo) === 'poster', [A.suits(im), A.suits(P.lines), A.suits(P.photo)].join()); }
ok('blown-up pixel art is found again', A.grain(img(160, 120, (x, y) => [((x >> 3) + (y >> 3)) % 2 ? 250 : 20, 40, 90, 255])) === 8);
// layers: as the slicer counts them
ok('layers', A.layersOf(8.9) === 44 && A.layersOf(7.5) === 37 && A.layersOf(8) === 40, [8.9, 7.5, 8].map(A.layersOf).join());
// colors, parts and links
const art = [{ id: 'a', pic: 'abc', on: 'fronts', x: 100, y: 80, w: 220, how: 'poster', n: 3, src: ['#ffffff', '#cc2222', '#222222'], colors: ['10100', '10200', '10101'] }, { id: 'b', pic: 'abc', on: 'front_2', x: 100, y: 140, w: 90, how: 'lines', n: 2, ink: 'groove', src: [], colors: [] }], paint = Paint.clean({ art: [...art, { on: 'nowhere', pic: 'x' }, { on: 'left', pic: '../x' }] }, 'h2c');
ok('only what makes sense gets in', paint.art.length === 2 && J(Paint.clean(paint, 'h2c').art) === J(paint.art), J(paint.art)); ok('no picture, no word of it', !('art' in Paint.clean({}, 'h2c')));
const values = { ...U.def, grid_width: 4, grid_depth: 4, num_drawers: 3, bin_units: 6 }, plan = Plater.partsPlan(values, { paint, bed: 'h2c' }), fronts = plan.filter(e => e.part === 'drawer_face'), without = Plater.partsPlan(values, { paint: Paint.clean({}, 'h2c'), bed: 'h2c' }).filter(e => e.part === 'drawer_face');
ok('every front with its piece of a picture is a part of its own', fronts.length === 3 && fronts.every(e => e.qty === 1) && without.length === 1, `${fronts.length}, without ${without.length}`);
ok('its colors are bodies with their filaments', J(fronts.find(e => e.ks[0] === 0).subs.filter(s => s.art).map(s => { const o = Paint.ofPart(s.part, fronts.find(e => e.ks[0] === 0).piece); return Paint.filament(paint, o.k, o.what, 'h2c'); })) === J(['10200', '10101']));
ok('a drawer that moves takes its own picture along', Paint.moveFronts(paint, [2, 0, 1]).art.find(l => /^front_/.test(l.on)).on === 'front_0' && Paint.moveFronts(paint, [0, 1]).art.length === 1);
{ const Design = require('../design.js'), D = Design(defs.params || defs), st = D.read({ v: 1, defaults: S.DEFAULTS.length - 1, use: 'workshop', load: 'medium', bed: 'h2c', params: { grid_width: 4 }, paint }); ok('a design keeps them, a link does not change', st.paint.art.length === 2 && D.write(st).paint.art.length === 2 && !D.forLink(st).paint.art && S.encode(D.forLink(st)) === S.encode(D.forLink({ ...st, paint: { ...st.paint, art: undefined } }))); }
// a part may not come out wider than it was, nor higher than its land: the spike of a real mountain front, 40 mm beside it, would have been found here
{ const box = (x, y, z) => ({ V: Float32Array.from([0, 0, 0, x, 0, 0, x, y, 0, 0, y, 0, 0, 0, z, x, 0, z, x, y, z, 0, y, z]), T: new Uint32Array(0) }), p = box(201, 55, 8.9); ok('land on a front', A.beyond(p, [box(201, 55, 18.9)], 10) === 0); ok('land higher than meant', A.beyond(p, [box(201, 55, 20)], 10) > 1); ok('a spike beside the front', Math.abs(A.beyond(p, [box(201, 55, 12), box(201, 96, 12)], 10) - 41) < 0.1); ok('a picture that lies in the face', A.beyond(p, [box(201, 55, 8.89), null], 0) === 0); }
console.log(bad ? `${bad} of ${all} WRONG` : `pictures: ${all} checks, all right`); process.exit(bad ? 1 : 0);
