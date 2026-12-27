// A storage folder: its photos, the marks on them, the list of things. Everything here is worked out again from three plain files each time:
//   photos/        the pictures                 marks.txt   where each thing is seen, and what gives the scale
//   items.json     what the things are, their sizes, and the answers of the person (products.json: what was found out about products)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import * as P from './picture.mjs'; import * as Q from './measure.mjs'; import { find as findMarkers } from './markers.mjs'; import * as Floor from './floor.mjs'; import * as Video from './video.mjs'; import * as Products from './products.mjs'; import { family, dangers } from './plan.mjs';

export const say = (...a) => console.log(...a);
export class Oops extends Error {}
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Oops(`${path.basename(f)} is not valid JSON: ${e.message}`); } };
export const save = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 1).replace(/\[\s+(-?[\d.]+(?:,\s+-?[\d.]+)*)\s+\]/g, (_, l) => '[' + l.replace(/\s+/g, ' ') + ']') + '\n');
export const key = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
// a length: 12, "12 mm", "1.2 cm", "1/2 in", "1 1/4\"" -> mm; anything else: null
export function mm(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? v : null; const m = /^\s*(?:(\d+)\s+)?(\d*\.?\d+)(?:\s*\/\s*(\d+))?\s*(mm|cm|m|in|inch|inches|"|ft)?\s*$/i.exec(String(v ?? '')); if (!m) return null;
  return (+(m[1] || 0) + m[2] / (m[3] || 1)) * ({ cm: 10, m: 1000, in: 25.4, inch: 25.4, inches: 25.4, '"': 25.4, ft: 304.8 }[(m[4] || '').toLowerCase()] || 1);
}
export const inRepo = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, 'model', 'gridfinidrawer.scad'))) return true; if (p === path.dirname(p)) return false; } };

export function open(dir) {
  if (inRepo(dir)) throw new Oops('This folder is inside the GridfiniDrawer project. Photos and lists are private: use a folder outside it.');
  const f = n => path.join(dir, n), J = { dir, f, photos: read(f('work/photos.json'), []), floor: read(f('work/floor.json'), { photos: [], floors: [] }), items: read(f('items.json'), { about: {}, items: {} }), products: Products.known(read(f('products.json'), {})), marksText: fs.existsSync(f('marks.txt')) ? fs.readFileSync(f('marks.txt'), 'utf8') : '' };
  J.about = J.items.about || {}; J.things = Object.fromEntries(Object.entries(J.items.items || {}).map(([n, t]) => [key(n), Products.withFacts({ name: n.trim(), ...t }, J.products)]));
  return J;
}

// ---------------------------------------------------------------- photos: numbered once, never again; cut into overlapping pieces with a ruler in photo pixels
const TILE = 1300;
export function look(J) {
  fs.mkdirSync(J.f('photos'), { recursive: true }); fs.mkdirSync(J.f('work'), { recursive: true });
  const pic = n => /\.(jpe?g|png|heic|heif|webp|tiff?|bmp)$/i.test(n) && !n.startsWith('.'), is = n => pic(n) || Video.isVideo(n), order = (a, b) => a.localeCompare(b, 'en', { numeric: true }), top = fs.readdirSync(J.f('photos'), { withFileTypes: true }), files = [...top.filter(e => !e.isDirectory() && is(e.name)).map(e => e.name).sort(order), ...top.filter(e => e.isDirectory() && !e.name.startsWith('.')).map(e => e.name).sort(order).flatMap(d => fs.readdirSync(path.join(J.f('photos'), d)).filter(is).sort(order).map(n => `${d}/${n}`))], fresh = [], now = {}, both = () => [...J.photos, ...J.floor.photos];
  // a video: its good pictures are put into work/video, and then used like photos
  const from = {}; for (const n of files.filter(Video.isVideo)) { const dir = `work/video/${n.replace(/[^\w]+/g, '_')}`, r = Video.frames(path.join(J.f('photos'), n), J.f(dir)); if (!r.files.length) { say(`${n}: this computer cannot read videos here${r.note ? ` (${r.note})` : ''}. Open assets/video-frames.html in a browser, choose the video, and put the pictures that it saves into ${path.dirname(n) === '.' ? 'photos/' : `photos/${path.dirname(n)}/`}. Then move the video out of there.`); continue; } say(`${n}: ${r.files.length} sharp pictures read with ${r.how}${r.note ? ` (${r.note})` : ''}`); for (const f of r.files) { const k = `${path.dirname(n) === '.' ? '' : path.dirname(n) + '/'}${f}`; from[k] = `${dir}/${f}`; files.push(k); } }
  for (const n of files) {
    if (Video.isVideo(n)) continue;
    const full = from[n] ? J.f(from[n]) : path.join(J.f('photos'), n), b = fs.readFileSync(full), hash = crypto.createHash('sha1').update(b).digest('hex').slice(0, 12), old = both().find(p => p.hash === hash); if (old) { if (old.file !== n && !files.includes(old.file)) old.file = n; continue; }
    let p; try { p = P.readPhoto(full); } catch (e) { say(`${n}: NOT READ. ${e.message}`); continue; }
    if (Math.max(p.w, p.h) > 4600) p = { ...P.shrink(p, 4600), f35: p.f35 };
    const id = 'p' + (both().reduce((m, q) => Math.max(m, +q.id.slice(1)), 0) + 1), me = { id, file: n, hash, w: p.w, h: p.h, f35: p.f35 }, marks = findMarkers(p), clip = /^video-/.test(path.basename(n)) ? path.basename(n).replace(/-[^-]*$/, '') : '';
    if (marks.length || clip) { J.floor.photos.push({ ...me, load: path.dirname(n) === '.' ? '' : path.dirname(n), clip, ...(from[n] ? { path: from[n] } : {}), ...(clip ? { blur: +Video.blur(p, marks).toFixed(1) } : {}), marks: marks.map(m => ({ id: m.id, side: Math.round(m.side), twice: m.twice, q: m.q.map(v => v.map(x => +x.toFixed(2))) })) }); if (Object.keys(now).length < 8) now[id] = p; if (!clip) say(`${n}: markers ${marks.map(m => m.id).join(' ')}`); continue; }      // a floor with markers: see floor.mjs
    J.photos.push(me); fresh.push(me);
    P.writePNG(J.f(`work/${id}.png`), p, 3);
    const s = Q.spots(p); save(J.f(`work/${id}.spots.json`), { plain: s.plain, share: +s.share.toFixed(3), spots: s.spots.map(o => ({ box: o.box.map(Math.round), area: Math.round(o.area), edge: o.edge, pts: Q.simpler(o.pts, 1.2).map(q => q.map(v => Math.round(v * 10) / 10)) })) });
    // pieces: about TILE pixels each, a fifth of overlap
    const cut = (len, n) => { const L = len / (n - (n - 1) * 0.2); return Array.from({ length: n }, (_, i) => [Math.round(i * L * 0.8), Math.round(i * L * 0.8 + L)]); }, X = cut(p.w, Math.max(1, Math.ceil(p.w / TILE))), Y = cut(p.h, Math.max(1, Math.ceil(p.h / TILE))); me.tiles = [];
    P.writePNG(J.f(`work/${id}-all.png`), ruled(P.shrink(p, 1400), 0, 0, p.w / Math.min(p.w, Math.round(p.w * Math.min(1, 1400 / Math.max(p.w, p.h))))));
    if (X.length * Y.length > 1) Y.forEach(([y0, y1], j) => X.forEach(([x0, x1], i) => { const t = `${id}-${'ABCDEFGHIJ'[j]}${i + 1}`; me.tiles.push([t, x0, y0, x1, y1]); P.writePNG(J.f(`work/${t}.png`), ruled(P.crop(p, x0, y0, x1, y1), x0, y0, 1)); }));
    me.plain = s.plain;
  }
  save(J.f('work/photos.json'), J.photos); J.floor.photos = J.floor.photos.filter(p => files.includes(p.file));
  if (J.floor.photos.length || J.floor.floors.length) { fs.mkdirSync(J.f('floor'), { recursive: true }); if (Floor.build(J, say, now)) keepFloor(J); if (Floor.draw(J).length) keepFloor(J); }
  return fresh;
}
export const keepFloor = J => fs.writeFileSync(J.f('work/floor.json'), JSON.stringify(J.floor));
// a white edge with numbers in photo pixels, and faint crosses in the picture
export function ruled(p, x0, y0, k) {
  const L = 46, T = 20, q = P.blank(p.w + L, p.h + T); P.paste(q, p, L, T); const step = [50, 100, 200, 500, 1000].find(s => s / k >= 90) || 2000;
  for (let v = Math.ceil(x0 / step) * step; v < x0 + p.w * k; v += step) { const x = L + (v - x0) / k; P.fill(q, x, T - 6, x + 2, T, [0, 0, 0]); P.letters(q, v, x - 14, 1, 1.4 | 0 || 1, [0, 0, 0], null); }
  for (let v = Math.ceil(y0 / step) * step; v < y0 + p.h * k; v += step) { const y = T + (v - y0) / k; P.fill(q, L - 6, y, L, y + 2, [0, 0, 0]); P.letters(q, v, 8, y - 4, 1, [0, 0, 0], null); }
  for (let v = Math.ceil(x0 / step) * step; v < x0 + p.w * k; v += step) for (let u = Math.ceil(y0 / step) * step; u < y0 + p.h * k; u += step) { const x = L + (v - x0) / k, y = T + (u - y0) / k; for (const [c, d] of [[[255, 255, 255], 1], [[0, 0, 0], 0]]) { P.fill(q, x - 5 + d, y + d, x + 6 + d, y + 1 + d, c, 0.55); P.fill(q, x + d, y - 5 + d, x + 1 + d, y + 6 + d, c, 0.55); } }
  return q;
}

// ---------------------------------------------------------------- marks.txt
//   p1 | 120 340 260 400 | AA battery            one thing in this box (left top right bottom, photo pixels); a fourth part gives the number: 12, or ~40 if it is a guess
//   p1 | scale card | 1410 560 1720 760          a thing of known size (a box round it, or its four corners in turn; for "line" the two ends)
//   p1 p3 | together | 900 210 = 120 1800; ...   the same points in two photos of one table: three or more. Only needed where no scale is in both
//   p1 | nothing | 10 10 60 90 | a stain         not a thing
export function marks(J) {
  const out = { seen: [], scale: [], together: [], nothing: [], bad: [] }, ids = new Set(J.photos.map(p => p.id)), nums = s => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  J.marksText.split(/\r?\n/).forEach((line, i) => {
    const raw = line.replace(/^\s*#.*|\s#\s.*$/, '').trim(); if (!raw) return; const c = raw.split('|').map(s => s.trim()), bad = why => out.bad.push(`marks.txt line ${i + 1}: ${why}: ${raw}`), who = c[0].split(/\s+/); if (!who.every(p => ids.has(p))) return bad('there is no such photo');
    if (/^together$/i.test(c[1])) { const q = c[2].split(';').map(nums).filter(l => l.length === 4); return who.length === 2 && q.length >= 3 ? out.together.push({ a: who[0], b: who[1], q }) : bad('needs two photos and three pairs of points'); }
    if (/^(scale\s|nothing$)/i.test(c[2] || '') && nums(c[1] || '').length >= 4) [c[1], c[2]] = [c[2], c[1]]; else if (!/^(scale\s|nothing$)/i.test(c[1] || '') && nums(c[1] || '').length < 4 && nums(c[2] || '').length === 4) [c[1], c[2]] = [c[2], c[1]];      // name and box in either order
    const m = /^scale\s+(.+)$/i.exec(c[1] || ''), b = nums(m || /^nothing$/i.test(c[1]) ? c[2] || '' : c[1] || ''), P1 = J.photos.find(p => p.id === who[0]);
    if (m) { const k = Q.known(m[1]); if (!k) return bad(`unknown scale. Known: ${Q.KNOWN}`); return [4, 8].includes(b.length) ? out.scale.push({ photo: who[0], text: m[1], k, b }) : bad('needs a box or four corners'); }
    if (b.length !== 4 || b[2] <= b[0] || b[3] <= b[1] || b[2] > P1.w + 40 || b[3] > P1.h + 40) return bad(`needs a box: left top right bottom, inside ${P1.w} x ${P1.h}`);
    if (/^nothing$/i.test(c[1])) return out.nothing.push({ photo: who[0], box: b, why: c[3] || '' });
    if (!c[2]) return bad('has no name'); const n = /^(~?)\s*(\d+)$/.exec(c[3] || '1'); if (!n) return bad('the number is not a number');
    out.seen.push({ photo: who[0], box: b, name: c[2], key: key(c[2]), n: +n[2], about: !!n[1], line: i + 1 });
  });
  return out;
}

const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])), size = b => (b[2] - b[0]) * (b[3] - b[1]), mid = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], wide = (b, by) => [b[0] - by, b[1] - by, b[2] + by, b[3] + by];
export const median = l => { const s = [...l].sort((a, b) => a - b), n = s.length; return n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2; };
// the middle value, where a sure measurement counts more than an unsure one: [[value, ±]]
export const middle = l => { const s = [...l].sort((a, b) => a[0] - b[0]), w = ([, e]) => 1 / Math.max(1, e) ** 2, half = s.reduce((a, q) => a + w(q), 0) / 2; let a = 0; for (const [i, q] of s.entries()) { a += w(q); if (Math.abs(a - half) < 1e-9 && s[i + 1]) return (q[0] + s[i + 1][0]) / 2; if (a > half) return q[0]; } return s[s.length - 1][0]; };
const inside = (p, q) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > q[1] !== p[j][1] > q[1] && q[0] < (p[j][0] - p[i][0]) * (q[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };

// ---------------------------------------------------------------- everything known from the pictures
// Heights first: a thing that two photos show from two places seems to move against the table, the more the higher it is. Then everything else, with these heights
export function study(J) { const a = look2(J, {}), high = heights(J, a); return withFloor(J, Object.keys(high).length ? { ...look2(J, high), high } : { ...a, high }); }
// what lies on floors with markers comes into the same list
function withFloor(J, st) {
  const f = Floor.list(J, key), top = Math.max(0, J.floor.last || 0, ...f.list.map(c => c.no)); st.floor = f; if (!f.parts.length) return st; for (const c of st.list) c.no += top; st.list.push(...f.list); st.notes.push(...f.notes); st.left.push(...f.left); const by = {}; for (const c of f.list) if (c.high) (by[c.key] ||= []).push(c.high);
  for (const [k, L] of Object.entries(by)) { const v = L.map(q => [q.h, q.e]), h = middle(v), e = Math.max(Math.min(...L.map(q => q.e)), L.length > 2 ? 1.5 * middle(L.map(q => [Math.abs(q.h - h), q.e])) : 0); if (!st.high[k] && e < 5 + 0.4 * h) st.high[k] = { h: +h.toFixed(1), e: +e.toFixed(1) }; } return st;
}
export const disc = (t, l, w) => !!t.round && l < 1.25 * w;
function heights(J, st) {
  // length and width if it is h high
  const long = (s, h) => { const v = st.views[s.photo], k = z => v.up / Math.max(1, v.up - z + v.base); return [0, 1].map(i => { const [lo, hi] = Q.ends(s.flat0, [Math.cos(s.turn + i * Math.PI / 2), Math.sin(s.turn + i * Math.PI / 2)], v.C, s.stray); return s.lying ? (hi - lo) / k(h / 2) : (hi > 0 ? hi / k(h) : hi) - (lo < 0 ? lo / k(h) : lo); }).sort((a, b) => b - a); };
  const pairs = [], out = {}, known = k => { const t = J.things[k] || {}, s = (t.size || []).map(mm); return s[2] ?? (t.round && s[1] && !disc(t, s[0] ?? 1e9, s[1]) ? s[1] : null); };
  // the middle of a thing on the table, if it is h high: its far edge is seen at the top, its near edge at the foot (a lying round thing: both at half height)
  const foot = (s, h) => { const v = st.views[s.photo], t = J.things[s.key] || {}; if (!s.ext) { const d = [s.c0[0] - v.C[0], s.c0[1] - v.C[1]], u = Math.atan2(d[1], d[0]); s.ext = [0, 1].map(i => { const w = [Math.cos(u + i * Math.PI / 2), Math.sin(u + i * Math.PI / 2)]; return [w, Q.ends(s.flat0, w, v.C, s.stray)]; }); }
    const k = z => v.up / Math.max(1, v.up - z + v.base), p = [...v.C]; for (const [w, [lo, hi]] of s.ext) { const m = s.lying ? (lo + hi) / 2 / k(h / 2) : ((lo < 0 ? lo / k(h) : lo) + (hi > 0 ? hi / k(h) : hi)) / 2; p[0] += w[0] * m; p[1] += w[1] * m; } return Q.put(st.table[s.photo].M, p); };
  for (const c of st.list) for (let i = 0; i < c.seen.length; i++) for (let j = 0; j < i; j++) {
    const a = c.seen[j], b = c.seen[i]; if (a.cut || b.cut || !a.flat0 || !b.flat0 || st.views[a.photo].weak || st.views[b.photo].weak) continue; const d = h => { const x = foot(a, h), y = foot(b, h); return [x[0] - y[0], x[1] - y[1]]; }, d0 = d(0), d1 = d(20), G = Math.hypot(d1[0] - d0[0], d1[1] - d0[1]) / 20; if (G < 0.1) continue;      /* both photos were taken from nearly the same place */
    pairs.push({ k: c.key, id: a.photo + b.photo, d, G, at: foot(a, 0), a, b });
  }
  if (!pairs.length) return out;
  // All at once (least squares): the unknown heights, and for each two photos how far they are off against each other, a little more with every mm away from the scale.
  // What is known in height and the scale itself hold it in place. The same sum says how sure each height is
  const ks = [...new Set(pairs.map(p => p.k))].filter(k => known(k) == null), ids = [...new Set(pairs.map(p => p.id))], N = ks.length + 6 * ids.length, high = Object.fromEntries(ks.map(k => [k, 10])), none = [0, 0]; for (const p of pairs) p.mid = st.views[p.id.match(/p\d+/)[0]].mid || none;
  let X = Array(N).fill(0), inv = null, sigma = 1; const cols = p => { const i = ks.indexOf(p.k), j = ks.length + 6 * ids.indexOf(p.id), u = (p.at[0] - p.mid[0]) / 100, w = (p.at[1] - p.mid[1]) / 100; return [i, j, [1, u, w]]; };
  const now = p => known(p.k) ?? high[p.k], rest = p => { const h = now(p), d = p.d(h), [, j, e] = cols(p); return [0, 1].map(a => d[a] - e.reduce((t, v, m) => t + v * X[j + 3 * a + m], 0)); };
  for (let round = 0; round < 8; round++) {
    const A = Array.from({ length: N }, () => Array(N + 1).fill(0)), add = (c, y, w) => { for (const [i, v] of c) { for (const [j, u] of c) A[i][j] += w * v * u; A[i][N] += w * v * y; } };
    ks.forEach((k, i) => add([[i, 1]], 15, 1 / 40 ** 2)); ids.forEach((_, i) => [0, 1].forEach(a => [1, 1.2, 1.2].forEach((q, m) => add([[ks.length + 6 * i + 3 * a + m, 1]], 0, sigma ** 2 / q ** 2))));
    for (const p of pairs) { const h = now(p), d = p.d(h), d1 = p.d(h + 2), [i, j, e] = cols(p), r = Math.hypot(...rest(p)), w = round < 2 ? 1 : 1 / Math.max(1, r / (1.5 * sigma)) ** 2; [0, 1].forEach(a => { const g = (d1[a] - d[a]) / 2, c = e.map((v, m) => [j + 3 * a + m, -v]); if (i >= 0) add([[i, g], ...c], g * h - d[a], w); else add(c, -d[a], w); }); }
    inv = A.map((r, i) => [...r.slice(0, N), ...r.map((_, j) => +(i === j)).slice(0, N), r[N]]); for (let i = 0; i < N; i++) { let b = i; for (let j = i; j < N; j++) if (Math.abs(inv[j][i]) > Math.abs(inv[b][i])) b = j; [inv[i], inv[b]] = [inv[b], inv[i]]; const q = inv[i][i] || 1e-9; inv[i] = inv[i].map(v => v / q); for (let j = 0; j < N; j++) if (j !== i && inv[j][i]) { const f = inv[j][i]; for (let m = i; m < inv[j].length; m++) inv[j][m] -= f * inv[i][m]; } }
    X = inv.map(r => r[2 * N]); ks.forEach((k, i) => { high[k] = Math.max(0, Math.min(250, X[i])); }); sigma = Math.max(0.5, Math.min(3, 1.5 * median(pairs.map(p => Math.hypot(...rest(p)) / 1.2))));
  }
  ks.forEach((k, i) => { const L = pairs.filter(p => p.k === k && [0, 1].every(m => { const [x, y] = [p.a, p.b].map(s => long(s, high[k])[m]); return Math.abs(x - y) < 3 + 0.05 * x; })); if (!L.length) return;      /* not as long in both photos: a part is missing in one */ const r = median(L.map(p => Math.hypot(...rest(p)))); if (mm((J.things[k]?.size || [])[2]) || r > 4 + 2 * sigma) return;      /* no height explains it: perhaps two different things */ const e = Math.max(3, 2 * sigma * Math.sqrt(inv[i][N + i]) + 0.1 * high[k]); if (e < 2.5 + 0.33 * high[k] && L.every(p => [p.a, p.b].every(s => { const x = long(s, 0), y = long(s, high[k]); return y[0] > 0.6 * x[0] && y[1] > 0.6 * x[1]; })))      /* else: flat, or not to be told. Not known stays not known */ out[k] = { h: +Math.max(1, high[k]).toFixed(1), e: +e.toFixed(1) }; });
  return out;
}
function look2(J, high) {
  const m = marks(J), notes = [...m.bad], S = {}, views = {}; for (const p of J.photos) S[p.id] = read(J.f(`work/${p.id}.spots.json`), { plain: false, spots: [] });
  // -- which spots belong to a mark: the biggest one inside its box; the others too if that one does not fill the box (a thing in pieces, a heap). What is left stays for somebody else
  const inBox = (photo, box) => { const w = wide(box, 0.05 * Math.max(box[2] - box[0], box[3] - box[1]) + 8); return S[photo].spots.filter(s => over(s.box, w) > 0.92 * size(s.box)).sort((a, b) => b.area - a.area); };
  const mine = (photo, box, heap) => { const q = inBox(photo, box); if (heap || q.length < 2) return q; const [a] = q, fill = i => (a.box[i + 2] - a.box[i]) / (box[i + 2] - box[i]); return Math.min(fill(0), fill(1)) > 0.86 ? [a] : q; };
  // -- scale: where the camera was
  for (const s of m.scale) {
    const p = J.photos.find(q => q.id === s.photo), k = s.k; let from, note = '';
    if (k.line) from = [[s.b[0], s.b[1]], [s.b[2], s.b[3]]];
    else if (k.dots) { const pts = s.b.length === 8 ? [0, 2, 4, 6].map(i => [s.b[i], s.b[i + 1]]) : [[s.b[0], s.b[1]], [s.b[2], s.b[1]], [s.b[2], s.b[3]], [s.b[0], s.b[3]]], near = 0.12 * Math.hypot(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1]), ds = S[s.photo].spots.filter(o => { const w = o.box[2] - o.box[0], h = o.box[3] - o.box[1]; return w / h < 1.6 && h / w < 1.6 && o.area > 0.6 * w * h && o.area < 0.95 * w * h; }); from = pts.map(q => { const c = ds.map(o => [Math.hypot(mid(o.box)[0] - q[0], mid(o.box)[1] - q[1]), mid(o.box), o.area]).filter(e => e[0] < near).sort((a, b) => b[2] - a[2] || a[0] - b[0])[0]; if (!c) note = 'dots placed by eye'; return c ? c[1] : q; }); }
    else {
      const box = s.b.length === 4 ? s.b : Q.box([0, 2, 4, 6].map(i => [s.b[i], s.b[i + 1]])), o = mine(s.photo, box).sort((a, b) => b.area - a.area)[0];
      if (k.round) { const d = o ? 2 * Math.sqrt(Q.area(Q.hull(o.pts)) / Math.PI) : (box[2] - box[0] + box[3] - box[1]) / 2, c = mid(o ? o.box : box); from = [[c[0] - d / 2, c[1]], [c[0] + d / 2, c[1]]]; if (!o) note = 'by eye'; }
      else { const c = o && Q.corners(o.pts); if (c && c.full > 0.93 && c.full < 1.04) from = c.q; else if (s.b.length === 8) { from = [0, 2, 4, 6].map(i => [s.b[i], s.b[i + 1]]); note = 'corners by eye'; } else { notes.push(`${s.photo}: the edges of the ${s.text} are not clear. Give its four corners in turn instead of a box.`); continue; } }
    }
    let to; if (k.line || k.round) to = [[0, 0], [k.line || k.round, 0]];
    else {      // corners in turn, clockwise, the first side a long one: so all photos of one table get the same directions, but for half a turn
      const [L, W] = k.size, turn = from.reduce((q, [x, y], i) => { const [u, v] = from[(i + 1) % 4]; return q + x * v - u * y; }, 0) < 0, len = i => Math.hypot(from[(i + 1) % 4][0] - from[i][0], from[(i + 1) % 4][1] - from[i][1]); if (turn) from = [...from].reverse();
      if (len(0) + len(2) < len(1) + len(3)) from = [1, 2, 3, 0].map(i => from[i]); to = [[0, 0], [L, 0], [L, W], [0, W]];
    }
    let H = Q.mapping(to, from); if (!H) { notes.push(`${s.photo}: the scale does not work out`); continue; }
    let v = Q.view(H, p, p.f35, k.base);
    // a thick scale (baseplate, bin): on the sides that look at the camera its foot is the outline, not its upper edge
    if (k.base > 1 && to.length === 4) for (let i = 0; i < 8; i++) { const [L, W] = k.size, z = (v.up - k.base) / v.up, near = (e, c, out) => out ? c + (e - c) * z : e, x0 = near(0, v.C[0], v.C[0] < 0), x1 = near(L, v.C[0], v.C[0] > L), y0 = near(0, v.C[1], v.C[1] < 0), y1 = near(W, v.C[1], v.C[1] > W), G = Q.mapping([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], from); if (!G) break; H = G; v = Q.view(H, p, p.f35, k.base); }
    v.weak = !!(k.line || k.round) || /eye/.test(note); v.kind = s.text; v.from = from; v.note = note;
    if (!v.weak && v.tilt > 40) notes.push(`${s.photo}: the camera was tilted by ${Math.round(v.tilt)} degrees; sizes are less sure. Take it from straight above.`);
    if (views[s.photo] && !views[s.photo].weak && v.weak) continue; v.mid = to.length === 4 ? [k.size[0] / 2, k.size[1] / 2] : [0, 0]; views[s.photo] = v;
  }
  // -- each mark: its spots, its size on the table
  for (const s of m.seen) {
    const p = J.photos.find(q => q.id === s.photo), t = J.things[s.key] || {}, v = views[s.photo], all = mine(s.photo, s.box, s.n > 1), L = all.filter(o => !m.seen.some(q => q !== s && q.photo === s.photo && size(q.box) < size(s.box) && over(wide(q.box, 8), o.box) > 0.92 * size(o.box))); s.spots = L; s.cut = Math.min(s.box[0], s.box[1], p.w - s.box[2], p.h - s.box[3]) < 12 || L.some(o => o.edge); const seenBox = L.length ? Q.box(L.flatMap(o => [[o.box[0], o.box[1]], [o.box[2], o.box[3]]])) : null; s.c = mid(seenBox && ![0, 1].some(i => seenBox[i + 2] - seenBox[i] < 0.82 * (s.box[i + 2] - s.box[i])) ? seenBox : s.box);
    if (!v) continue; let h = mm((t.size || [])[2]) || high[s.key]?.h || null, z = h || 0; s.at = v.flat(s.c, h ? h / 2 : 0); if (s.n > 1 || s.cut) continue;
    const pts = L.length ? L.flatMap(o => o.pts) : null, ext = pts && Q.box(pts); if (pts && [0, 1].some(i => ext[i + 2] - ext[i] < 0.82 * (s.box[i + 2] - s.box[i]))) { notes.push(`marks.txt line ${s.line}: the program sees only a part of "${s.name}" in ${s.photo} (its color is too much like the table, or the box is too big). Not measured there.`); continue; }
    if (!pts) { const r = [[s.box[0], s.box[1]], [s.box[2], s.box[1]], [s.box[2], s.box[3]], [s.box[0], s.box[3]]].map(q => v.flat(q, z)); s.box_mm = [Q.around(r).l, Q.around(r).w]; continue; }
    const flat = pts.map(q => v.flat(q, 0)), a = Q.around(flat), lying = t.round && !disc(t, a.l, a.w); if (lying && !h) { h = z = 0.95 * a.w; s.at = v.flat(s.c, h / 2); } const k = v.up / Math.max(1, v.up - z + v.base), half = v.up / Math.max(1, v.up - z / 2 + v.base); s.turn = a.turn; s.flat0 = flat; s.c0 = Q.around(flat).at || v.flat(s.c, 0); s.lying = lying; s.stray = 4 * Math.max(p.w, p.h) / 1800 / Math.hypot(v.H[0], v.H[3]);
    // The far side of the outline is the thing's upper edge, which looks too far out; the near side is where it stands on the table. (Lying round things: both at half height.)
    s.lw = [0, 1].map(i => { const u = [Math.cos(a.turn + i * Math.PI / 2), Math.sin(a.turn + i * Math.PI / 2)], [lo, hi] = Q.ends(flat, u, v.C, 4 * Math.max(p.w, p.h) / 1800 / Math.hypot(v.H[0], v.H[3])), f = lying ? half : k; return lying ? (hi - lo) / f : (hi > 0 ? hi / f : hi) - (lo < 0 ? lo / f : lo); });
    s.lost = [a.l, a.w].map((q, i) => Math.max(0, q - s.lw[i])); if (s.lw[1] > s.lw[0]) { s.lw.reverse(); s.lost.reverse(); }
    // how far off this can be: the edge of a spot, the scale, a lens that is not known, a height that is not known
    const px = 1 / Math.max(1e-6, Math.hypot(...[0, 3].map(i => v.H[i]))) * Math.max(p.w, p.h) / 1800, rel = (v.weak ? 0.05 : 0.02) + (h ? (v.lens ? 0.1 : 0.2) * z / v.up + (high[s.key] ? high[s.key].e / v.up : 0) : 0.1); s.pm = [a.l, a.w].map((q, i) => Math.max(1.2, 2 * px) + rel * q + (lying || z < 0.3 * a.w ? 0 : 0.4 * s.lost[i]));      // (the last part: a thing that gets narrower towards the top)
    if (L.length === 1) { const c = Math.cos(-a.turn), n = Math.sin(-a.turn); const f = s.lw[0] / a.l; s.outline = Q.simpler(flat, 0.35).map(([x, y]) => { x -= a.at[0]; y -= a.at[1]; return [+((x * c - y * n) * f).toFixed(1), +((x * n + y * c) * f).toFixed(1)]; }); }
  }
  // -- one table: photos whose marks lie at the same places in mm, or that were joined by hand
  const table = {}, groups = []; for (const p of J.photos) if (views[p.id]) table[p.id] = { g: p.id, M: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
  const at = s => table[s.photo] && s.at ? Q.put(table[s.photo].M, s.at) : null, of = id => m.seen.filter(s => s.photo === id), covers = (id, g) => { const p = J.photos.find(q => q.id === id), v = views[id]; return [[0, 0], [p.w, 0], [p.w, p.h], [0, p.h]].map(q => Q.put(table[id].M, v.flat(q))); };
  // Far from the scale two photos drift apart by some cm. What both show tells how much (a little shift, turn and stretch; held small)
  const drift = (P, X) => { const c = [median(P.map(p => p[0])), median(P.map(p => p[1]))]; let w = P.map(() => 1), S; for (let r = 0; r < 4; r++) { S = [0, 1].map(a => { const A = [[1 / 100, 0, 0, 0], [0, 4, 0, 0], [0, 0, 4, 0]]; P.forEach((p, i) => { const e = [1, (p[0] - c[0]) / 100, (p[1] - c[1]) / 100], d = X[i][a] - p[a]; e.forEach((v, m) => { e.forEach((u, n) => { A[m][n] += w[i] * v * u / 9; }); A[m][3] += w[i] * v * d / 9; }); }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k < 4; k++) A[j][k] -= f * A[i][k]; } return A.map((q, i) => q[3] / q[i]); }); w = P.map((p, i) => 1 / Math.max(1, Math.hypot(...[0, 1].map(a => p[a] + S[a][0] + S[a][1] * (p[0] - c[0]) / 100 + S[a][2] * (p[1] - c[1]) / 100 - X[i][a])) / 5) ** 2); }
    const [a, b] = S.map(q => [q[0] - (q[1] * c[0] + q[2] * c[1]) / 100, q[1] / 100, q[2] / 100]); return [1 + a[1], a[2], a[0], b[1], 1 + b[2], b[0], 0, 0, 1]; };
  const put = (id, x) => x && table[id].fit ? Q.put(table[id].fit, x) : x;
  const part = o => (o.seen || [o.s || o]).every(s => s.cut), pair = (A, B, far) => { const c = []; A.forEach((a, i) => B.forEach((b, j) => { const d = Math.hypot(a.x[0] - b.x[0], a.x[1] - b.x[1]); const cut = a.key === b.key && (part(a) || part(b)) ? 0.5 * Math.max(0, ...[a, b].flatMap(o => o.seen || [o.s || o]).map(s => s.lw ? s.lw[0] : 0)) + 5 : 0;      /* cut off by the edge: its middle is somewhere else */ if (d < Math.max(cut, a.key === b.key ? far * 1.8 : far)) c.push([d + (a.key === b.key ? 0 : far), i, j]); })); const u = new Set(), w = new Set(), out = []; for (const [, i, j] of c.sort((a, b) => a[0] - b[0])) if (!u.has(i) && !w.has(j)) { u.add(i); w.add(j); out.push([A[i], B[j]]); } return out; };
  const mul = (p, q) => Array.from({ length: 9 }, (_, i) => [0, 1, 2].reduce((s, k) => s + p[3 * (i / 3 | 0) + k] * q[3 * k + i % 3], 0)), joined = (a, b, M) => { table[b] = { g: table[a].g, M }; };
  const byHand = t => {      // points in both photos -> mm of the first
    const A = views[t.a] ? t : views[t.b] ? { a: t.b, b: t.a, q: t.q.map(([x, y, u, v]) => [u, v, x, y]) } : null; if (!A) { notes.push(`${t.a} ${t.b}: together, but neither has a scale`); return; }
    const to = A.q.map(q => views[A.a].flat([q[0], q[1]])), from = A.q.map(q => [q[2], q[3]]), p = J.photos.find(q => q.id === A.b);
    if (!views[A.b]) { const H = Q.mapping(to, from); if (H) { views[A.b] = { ...Q.view(H, p, p.f35), weak: A.q.length < 4 || views[A.a].weak, kind: `from ${A.a}`, from }; for (const s of of(A.b)) s.at = views[A.b].flat(s.c, 0); table[A.b] = { g: A.b, M: [1, 0, 0, 0, 1, 0, 0, 0, 1] }; } joined(A.a, A.b, [1, 0, 0, 0, 1, 0, 0, 0, 1]); table[A.b].hand = true; }
    else if (table[A.a].g !== table[A.b].g) { const M = Q.mapping(A.q.slice(0, 2).map(q => views[A.b].flat([q[2], q[3]])), to.slice(0, 2)); if (M) { const g = table[A.b].g; if (g === A.b) joined(A.a, A.b, mul(table[A.a].M, M)); else notes.push(`${t.a} ${t.b}: join ${t.a} with ${g} instead.`); } }
  };
  for (const t of m.together) if (!views[t.a] || !views[t.b]) byHand(t);
  const ids = J.photos.map(p => p.id).filter(i => views[i]);
  for (let i = 0; i < ids.length; i++) for (let j = 0; j < i; j++) {
    const a = ids[j], b = ids[i], A = views[a], B = views[b]; if (table[b].hand || table[b].g !== b || A.kind !== B.kind || A.from.length < 4 || B.from.length < 4) continue;
    const [L, W] = Q.known(A.kind).size, turns = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [-1, 0, L, 0, -1, W, 0, 0, 1], ...(Math.abs(L - W) < 1 ? [[0, -1, L, 1, 0, 0, 0, 0, 1], [0, 1, 0, -1, 0, L, 0, 0, 1]] : [])]; let best = null;      // (the corners do not say which end is which)
    for (const T of turns) {
      const M = T, X = of(a).filter(s => s.at).map(s => ({ ...s, x: s.at })), Y = of(b).filter(s => s.at).map(s => ({ ...s, x: Q.put(M, s.at) })), n = pair(X, Y, 14).filter(([p, q]) => p.key === q.key).length;
      table[b] = { g: b, M }; const ca = covers(a, 0), cb = covers(b, 0), ia = X.filter(s => inside(cb, s.x)).length, ib = Y.filter(s => inside(ca, s.x)).length, share = n / Math.max(1, Math.min(ia, ib)); table[b] = { g: b, M: [1, 0, 0, 0, 1, 0, 0, 0, 1] }; if (n >= 3 && share >= 0.5 && (!best || n > best.n)) best = { n, M };
    }
    if (best) { const T = table[a].M; joined(a, b, mul(T, best.M)); }
  }
  for (const t of m.together) if (views[t.a] && views[t.b]) byHand(t);
  // -- one thing, seen in several photos: counted once
  const list = [];
  for (const g of new Set(ids.map(i => table[i].g))) {
    const P0 = ids.filter(i => table[i].g === g), C = [];
    for (const id of P0) {
      const Y = of(id).map(s => ({ s, key: s.key, x: at(s) })); let pairs = pair(C, Y, 14); for (let r = 0; r < 3; r++) { const L = pairs.filter(([c, y]) => c.key === y.key && !y.s.cut && !part(c)); if (L.length < 5) break; table[id].fit = drift(L.map(([, y]) => at(y.s)), L.map(([c]) => c.x)); for (const y of Y) y.x = put(id, at(y.s)); pairs = pair(C, Y, 14); } const hit = new Map(pairs.map(([c, y]) => [y, c]));
      for (const y of Y) { const c = hit.get(y); if (c) { if (c.key !== y.key) notes.push(`The same place has two names: "${c.seen[0].name}" in ${c.seen[0].photo} (line ${c.seen[0].line}) and "${y.s.name}" in ${id} (line ${y.s.line}). Two things, or one with two names?`); if (c.key === y.key) { if (part(c) && !y.s.cut) c.x = y.x; c.seen.push(y.s); continue; } } C.push({ key: y.key, x: y.x, seen: [y.s] }); }
    }
    const wanted = (c, id) => {      // where another photo should show it, if at all
      if (c.seen.some(s => s.photo === id)) return null; const p = J.photos.find(q => q.id === id), q = views[id], M = Q.put(Q.back(table[id].M), table[id].fit ? Q.put(Q.back(table[id].fit), c.x) : c.x), px = Q.put(q.H, M), one = Q.put(q.H, Q.put(Q.back(table[id].M), [c.x[0] + 10, c.x[1]])), e = 0.03 * p.w + 0.55 * Math.max(20, ...c.seen.map(s => s.lw ? s.lw[0] : 0)) * Math.hypot(one[0] - px[0], one[1] - px[1]) / 10; if (px[0] < e || px[1] < e || px[0] > p.w - e || px[1] > p.h - e) return null; return { p, px }; };
    // Two things of one name, each missing just where the other photo has the other one: it is one thing, seen a little off (far from the scale, high, or half seen by the program)
    for (let i = 0; i < C.length; i++) for (let j = C.length - 1; j > i; j--) { const a = C[i], b = C[j], d = Math.hypot(a.x[0] - b.x[0], a.x[1] - b.x[1]), A = a.seen.map(s => s.photo), B = b.seen.map(s => s.photo); if (a.key !== b.key || d > 60 || A.some(q => B.includes(q)) || !(B.some(id => wanted(a, id)) && A.some(id => wanted(b, id)) || d < Math.max(25, 0.25 * Math.max(0, ...[...a.seen, ...b.seen].map(s => s.lw ? s.lw[0] : 0))) && (B.some(id => wanted(a, id)) || A.some(id => wanted(b, id)))) || C.some(o => o !== a && o !== b && o.key === a.key && Math.hypot(o.x[0] - a.x[0], o.x[1] - a.x[1]) < 1.5 * d)) continue; a.seen.push(...b.seen); C.splice(j, 1); }
    for (const c of C) for (const id of P0) {
      const q = wanted(c, id); if (!q) continue; const { p, px } = q;
      if (m.nothing.some(s => s.photo === id && Math.hypot(mid(s.box)[0] - px[0], mid(s.box)[1] - px[1]) < 0.09 * p.w)) continue;
      notes.push(`"${c.seen[0].name}" (${c.seen[0].photo}, line ${c.seen[0].line}) should also be in ${id} near ${Math.round(px[0])} ${Math.round(px[1])}, but is not marked there. If it is, and the program takes it for another one: "count" in items.json says how many there are.`);
    }
    list.push(...C.map(c => ({ ...c, table: g })));
  }
  for (const s of m.seen) if (!views[s.photo]) list.push({ key: s.key, seen: [s], table: s.photo });
  list.forEach((c, i) => { c.no = i + 1; c.n = Math.max(...c.seen.map(s => s.n)); c.about = c.seen.some(s => s.about); c.name = c.seen[0].name; });
  // -- what is on a photo and in no mark
  const left = [];
  for (const p of J.photos) {
    const boxes = [...m.nothing.filter(s => s.photo === p.id).map(s => wide(s.box, 8)), ...m.scale.filter(s => s.photo === p.id).map(s => wide(Q.box(s.b.length === 4 ? [[s.b[0], s.b[1]], [s.b[2], s.b[3]]] : [0, 2, 4, 6].map(i => [s.b[i], s.b[i + 1]])), 14))], taken = new Set(m.seen.filter(s => s.photo === p.id).flatMap(s => s.spots));
    const exact = m.seen.filter(s => s.photo === p.id); if (!S[p.id].plain) { notes.push(`${p.id}: the table is not plain or very full, so the program cannot search it for forgotten things. Look a third time yourself.`); }
    else S[p.id].spots.forEach(o => { const c = Math.max(0, ...boxes.map(b => over(b, o.box) / Math.max(1, size(o.box))));
      // several marks in one spot (things that touch), or a mark that covers only a part of it: taken too
      if (!taken.has(o) && c < 0.5 && !exact.some(s => over(s.box, o.box) > 0.3 * size(o.box) && !s.spots.length)) {
        // cut off by the edge of this photo, but marked in another photo of the same table: fine
        if (o.edge && views[p.id]) { const x = Q.put(table[p.id].M, views[p.id].flat(mid(o.box))), r = Q.around(o.pts.map(q => views[p.id].flat(q))).l / 2; if (list.some(c => c.table === table[p.id].g && c.x && !c.seen.some(q => q.photo === p.id) && Math.hypot(c.x[0] - x[0], c.x[1] - x[1]) < 18 + r + Math.max(...c.seen.map(q => q.lw ? q.lw[0] / 2 : 15)))) return; }
        left.push({ photo: p.id, box: o.box.map(Math.round), edge: o.edge });
      } });
    for (const s of exact) { if (S[p.id].plain && !S[p.id].spots.some(o => over(o.box, s.box) > 0.2 * Math.min(size(o.box), size(s.box)))) notes.push(`marks.txt line ${s.line}: there seems to be nothing in the box of "${s.name}" (${p.id}).`); for (const t of exact) if (t.line > s.line && over(s.box, t.box) > 0.7 * Math.min(size(s.box), size(t.box)) && over(s.box, t.box) > 0.5 * Math.max(size(s.box), size(t.box))) notes.push(`marks.txt lines ${s.line} and ${t.line} are the same box in ${p.id}: "${s.name}" and "${t.name}".`); }
  }
  return { ...m, views, table, list, left, notes, plain: Object.fromEntries(J.photos.map(p => [p.id, S[p.id].plain])) };
}

// ---------------------------------------------------------------- the list of things: photos and items.json together
// size: [length, width, height] in mm as the thing lies; null where nobody knows. from: standard, published, told, or photo
const RISK = { 'coin battery': 'coin cell', 'lithium battery': 'battery', magnet: 'magnet', medicine: 'poison', 'medical needle': 'sharp', blade: 'sharp', pin: 'sharp' };
// what a name says is dangerous. Coin batteries never get a bin; for the rest "careful": [] and "how" in items.json count more
function guard(t, notes) {
  if (t.emptied) return; const risk = dangers(t.name), never = risk.find(c => c.never), drug = risk.find(c => c.id === 'medicine'), looked = t.raw?.careful && !t.raw.careful.length, out = never || (!looked && !t.how && drug); if (!risk.length || looked && !never) return;
  t.careful = [...new Set([...(t.careful || []), ...risk.map(c => RISK[c.id])])]; if (out) { t.how = 'outside'; t.note ||= out.say; } const say = `"${t.name}": ${risk.map(c => c.say).join(' ')}`; if (!notes.includes(say)) notes.push(say);
}
export function inventory(J, st = study(J)) {
  const names = new Map(); for (const c of st.list) { if (!names.has(c.key)) names.set(c.key, []); names.get(c.key).push(c); } for (const k of Object.keys(J.things)) if (!names.has(k)) names.set(k, []);
  const out = [];
  for (const [k, C] of names) {
    const t = J.things[k] || {}, D3 = Products.readShape(J, t), book = (Array.isArray(t.size) ? t.size : []).map(mm), said = D3 ? [0, 1, 2].map(i => book[i] ?? D3.size[i]) : book, M = C.flatMap(c => c.seen).filter(s => s.lw), n = t.count ?? C.reduce((a, c) => a + c.n, 0), name = t.name || C[0].name; if (!C.length && !t.count) { st.notes.push(`"${name}" is in items.json but in no mark and has no "count". It is left out.`); continue; }
    const usual = [0, 1].map(i => median(M.map(s => s.pm[i]))), floor = M.length > 0 && M.every(s => s.where), spread = [0, 1].map(i => Math.max(...M.map(s => s.lw[i])) - Math.min(...M.map(s => s.lw[i]))), torn = [0, 1].map(i => !floor && M.length > 1 && M.length < 4 && spread[i] > Math.max(6, 2.5 * usual[i], 0.12 * median(M.map(s => s.lw[i])))), pic = M.length ? [0, 1].map(i => torn[i] ? Math.max(...M.map(s => s.lw[i])) : floor ? middle(M.map(s => [s.lw[i], s.pm[i]])) : median(M.map(s => s.lw[i]))) : null, pm = pic && [0, 1].map(i => Math.max(torn[i] ? spread[i] / 3 : 0, floor ? Math.min(...M.map(s => s.pm[i])) : median(M.map(s => s.pm[i])), M.length > 2 ? 1.5 * median(M.map(s => Math.abs(s.lw[i] - pic[i]))) : 0)), S = [said[0] ?? pic?.[0] ?? null, said[1] ?? pic?.[1] ?? null, said[2] ?? null]; if (t.round && S[2] === null && S[1] && !disc(t, S[0], S[1])) S[2] = S[1]; const up = S[2] === null ? st.high[k] : null; if (up) S[2] = up.h; if (torn.some((v, i) => v && said[i] == null)) st.notes.push(`${name}: the photos do not agree (${torn[0] ? 'length' : 'width'} ${Math.round(Math.min(...M.map(s => s.lw[torn[0] ? 0 : 1])))} to ${Math.round(Math.max(...M.map(s => s.lw[torn[0] ? 0 : 1])))} mm). The largest is taken, for a thing half seen looks too small. Look at them, or ask.`);
    const from = [0, 1, 2].map(i => said[i] != null ? book[i] == null ? 'model' : (Array.isArray(t.from) ? t.from[i] : t.from) || 'told' : S[i] != null ? 'photo' : ''), own = +t.plus_minus || (/standard|published/.test(String(t.from || '')) ? 0.3 : /shop/.test(String(t.from || '')) ? 2 : 1), product = !!(t.product || t.maker || t.model || t.contents), off = [0, 1, 2].map(i => S[i] == null ? null : said[i] != null ? own : i === 2 && up ? up.e : +(pm[Math.min(i, 1)]).toFixed(1));
    // a book size that the photo does not confirm: perhaps it is another thing
    const far0 = product && !t.checked && pic && book.every(v => v) && book.length === 3 ? Products.offBy(book, pic, pm) : null; if (far0 > 0.1) st.notes.push(`"${name}": the page says ${book.map(v => +v.toFixed(1)).join(' x ')} mm, the photo says ${pic.map(v => v.toFixed(0)).join(' x ')} mm (+-${pm.map(v => v.toFixed(0)).join(', ')}), ${Math.round(100 * far0)} % off. The size of the packaging? Another size, generation or country? Inches? If it is right, write "checked": true.`);
    st.notes.push(...Products.doubts(name, t));
    if (far0 === null && pic && said[0] && said[1]) { const A = [said[0], said[1]].sort((a, b) => b - a), B = [said[0], said[2] || said[1]].sort((a, b) => b - a), far = q => Math.max(...[0, 1].map(i => (Math.abs(pic[i] - q[i]) - 1.5 * pm[i] - 1.5) / q[i])); if (Math.min(far(A), far(B)) > 0.12 && !t.checked) st.notes.push(`"${name}": the list says ${said.slice(0, 2).map(v => +v.toFixed(1)).join(' x ')} mm, the photo says ${pic.map(v => v.toFixed(0)).join(' x ')} mm (+-${pm.map(v => v.toFixed(0)).join(', ')}). Is it really that? If yes, write "checked": true.`); }
    const me = { key: k, name, n, about: t.count === undefined && C.some(c => c.about), size: S.map(v => v == null ? null : +v.toFixed(1)), off, from, source: t.source || '', pic, pm, places: C, new: !J.things[k], unknown: !!t.unknown || /^unknown/i.test(name), what: t.what || '', round: !!t.round, grams: t.grams ?? null, group: t.group || '', use: t.use || 'sometimes', careful: t.careful || [], how: t.how || '', with: t.with || '', bin: t.bin || '', metal: !!t.metal, label: t.label || family({ ...t, name })?.short || name, beside: t.beside || '', order: t.order, grow: t.grow, at: t.at || '', nest: mm(t.nest) || 0, outline: D3?.outline || (M.find(s => s.outline && !s.cut) || {}).outline?.map(([x, y]) => [x, +(-y).toFixed(1)]) || null,      // (in a photo y goes down, in a bin it goes to the back: without the turn the pocket would be a mirror image)
      note: t.note || '', maker: t.maker || '', model: t.model || '', product: t.product || '', sure: Products.SURE[t.sure] ? t.sure : '', read: t.read || '', guessed: t.guessed || '', others: t.others || [], raw: t, model_3d: t.model_3d || null, inside: Products.inside(t, n), store: t.contents?.length ? t.store === 'contents' ? 'contents' : 'box' : '' }; out.push(me);
    if (me.store === 'contents') { me.emptied = true; out.push(...Products.takeOut(me, t, mm)); }      // the box is not stored: what was in it is
  }
  for (const t of out) guard(t, st.notes);
  // known things all come out too long, or all too short, on a floor with paper markers: the printer changed their size
  const R = out.filter(t => t.pic && t.from[0] !== 'photo' && /standard|published|told/.test(String(t.from[0])) && t.places.some(c => c.seen.some(s => s.where)) && t.size[0] > 45).map(t => t.pic[0] / t.size[0]), r = R.length > 2 ? median(R) : 1;
  if (Math.abs(r - 1) > 0.02 && median(R.map(v => Math.abs(v - r))) < 0.6 * Math.abs(r - 1)) st.notes.push(`On the floor map ${R.length} things of known size come out about ${Math.abs(100 * (r - 1)).toFixed(0)} % too ${r > 1 ? 'long' : 'short'}. Were the paper markers printed at another size? Measure a black square with a ruler (perhaps it is about ${((J.about.marker || 84) / r).toFixed(0)} mm) and write down what you measured: "about": { "marker": ... }. Names, numbers and parts stay.`);
  return out.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
}
// what to ask the person, the most useful first
export function questions(inv) {      // edge: a few mm decide whether a bin (or the drawer) one square shorter will do
  const edge = t => [2, 3, 4, 5, 6, 7].some(k => t.size[0] - t.off[0] < 42 * k - 5.9 && t.size[0] + t.off[0] > 42 * k - 5.9);
  const q = []; for (const t of inv) { if (t.raw?.contents) for (const c of Products.counts(t.raw, t.n)) if (c.there === undefined && c.seen !== undefined && c.seen !== c.full) q.push([2.2, t, `${t.name}: a full one has ${c.full} (${c.c.name}), the photo shows ${c.seen}. How many are there really?`]); if (t.how === 'outside' || t.emptied) continue; if (t.unknown) q.push([3, t, `What is this: ${t.name.replace(/^unknown:?\s*/i, '') || 'thing without a name'}? (${[...new Set(t.places.map(c => 'no. ' + c.no))].join(', ')})`]); if (t.size[0] == null || t.size[1] == null) q.push([7, t, `${t.name}: how long, wide and high is it?`]); else if (t.size[2] == null) q.push([t.size[0] > 300 ? 0.4 : 5 + Math.min(1, t.size[0] / 200), t, `${t.name}: how high is it at its highest point, lying as in the photo?`]); else if (t.off[0] > 4 && t.from[0] === 'photo' && (t.off[0] > 8 || edge(t))) q.push([edge(t) && t.size[0] > 110 ? 2.6 : 1.2, t, `${t.name}: how long is it exactly? The photo says ${Math.round(t.size[0])} mm, give or take ${Math.round(t.off[0])}.`]); if (t.from[2] === 'photo' && t.off[2] > 5 && !t.round) q.push([1.9 + t.off[2] / 40, t, `${t.name}: how high is it at its highest point, lying as in the photo? The photos say ${Math.round(t.size[2])} mm, give or take ${Math.round(t.off[2])}.`]); if (t.about) q.push([0.5, t, `${t.name}: about how many are there? I guess ${t.n}.`]); }
  return q.sort((a, b) => b[0] + (b[1].use === 'often') - a[0] - (a[1].use === 'often')).map(([, t, text]) => ({ key: t.key, text }));
}
