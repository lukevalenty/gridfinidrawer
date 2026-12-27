// Products: what was found out about a thing by its brand and model, and what is inside it. Nothing here goes online: the assistant searches, this file keeps, checks and uses what was found.
//   products.json   facts about products, no private words in it: may be copied into the next storage folder, so that nothing is looked up twice
//   items.json      "product": "Name in products.json", and what is true only here: how sure, what was read, how many are left, own box or taken out
import fs from 'node:fs'; import path from 'node:path';
import * as Q from './measure.mjs';
const key = s => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' '), list = v => Array.isArray(v) ? v : v ? [v] : [], num = v => Number.isFinite(v) && v >= 0;
export const SURE = { exact: 'exact product', line: 'the product line, not the exact model', kind: 'only what kind of thing it is' };

// ---------------------------------------------------------------- the facts of a product under what the list itself says
export const known = file => Object.fromEntries(Object.entries(file || {}).filter(([, p]) => p && typeof p === 'object').map(([n, p]) => [key(n), { name: n.trim(), ...p }]));
const FACTS = ['maker', 'model', 'codes', 'size', 'from', 'source', 'plus_minus', 'round', 'grams', 'metal', 'what', 'package', 'pieces', 'others', 'contents', 'model_3d', 'looked_up', 'not_found', 'hint', 'careful'];
export function withFacts(t, products) { const p = products[key(t.product)]; if (!p) return t; const f = Object.fromEntries(FACTS.filter(k => p[k] !== undefined).map(k => [k, p[k]])); if (Array.isArray(t.size) && t.size.some(v => v != null)) for (const k of ['size', 'from', 'source', 'plus_minus']) delete f[k]; return { ...f, ...t, facts: p.name, contents_source: p.source || '' }; }

// ---------------------------------------------------------------- contents
const own = (v, c, only) => typeof v === 'number' ? only ? v : undefined : v && typeof v === 'object' ? Object.entries(v).find(([n]) => key(n) === key(c.name))?.[1] : undefined;
// how many: full (when the box is complete), n (what is there). seen: counted in the photo, there: told by the person
export function counts(t, boxes) { const L = list(t.contents); return L.map(c => { const full = (c.count ?? (list(c.sizes).length || 1)) * Math.max(1, boxes), seen = own(t.seen, c, L.length === 1), there = own(t.there, c, L.length === 1); return { c, full, seen, there, n: there ?? seen ?? full }; }); }
export const childKey = (t, c) => `${t.key}: ${key(c.name)}`;
// a thing whose contents lie in bins: one entry for each kind of content. mm: turns a written length into mm
export function takeOut(t, raw, mm) {
  return counts(raw, t.n).filter(q => q.n > 0 || q.full > 0).map(({ c, full, n }) => { const said = [0, 1, 2].map(i => mm(list(c.size)[i])), S = [...said]; if (c.round && S[2] == null && S[1] && !(S[0] < 1.25 * S[1])) S[2] = S[1]; const from = S.map((v, i) => v == null ? '' : (Array.isArray(c.from) ? c.from[i] : c.from) || 'published'), off = S.map((v, i) => v == null ? null : +c.plus_minus || (/standard|published/.test(from[i]) ? 0.3 : from[i] === 'shop' ? 2 : 1));
    return { key: childKey(t, c), name: c.name, n, full, of: t.key, about: false, size: S.map(v => v == null ? null : +v.toFixed(1)), off, from, source: c.source || raw.contents_source || t.source || '', pic: null, pm: null, places: t.places, new: false, unknown: false, what: [`from: ${t.name}`, list(c.sizes).join(', ')].filter(Boolean).join('; '), sizes: list(c.sizes), round: !!c.round, grams: c.grams ?? null, group: c.group || t.group, use: c.use || t.use, hint: c.hint || c.careful || t.hint || t.careful, how: c.how || '', with: c.with || '', beside: c.beside || '', order: c.order, bin: c.bin || '', metal: c.metal ?? t.metal, label: c.label || c.name, grow: c.grow ?? t.grow, outline: null, note: c.note || '' }; });
}
export const pieces = t => list(t.contents).reduce((a, c) => a + (c.count ?? (list(c.sizes).length || 1)), 0);
export const site = s => { const m = /^https?:\/\/(?:www\.)?([^/\s:?#]+)/i.exec(String(s || '')); return m ? m[1].toLowerCase() : ''; };
const where = (from, source) => from === 'shop' ? 'from a shop page' : from === 'standard' ? 'from the standard' : from === 'told' ? 'told by you' : from === 'photo' ? 'counted in the photo' : `from the maker’s ${/\.pdf\b/i.test(source || '') ? 'data sheet' : 'page'}`;
// "24 markers inside, from the maker's page"
export function inside(t, boxes = 1) { const L = list(t.contents); if (!L.length) return ''; const n = counts(t, boxes), full = n.reduce((a, q) => a + q.full, 0), now = n.reduce((a, q) => a + q.n, 0), name = L.length === 1 ? L[0].name.toLowerCase() : 'pieces'; return `${now} ${name} inside${now !== full ? ` (${full} when full)` : ''}, ${where([L[0].from].flat()[0] || 'published', L[0].source || t.contents_source || t.source)}`; }

// ---------------------------------------------------------------- what does not fit together
// Is the size in the books the size in the photo? A thing may lie on another side than the maker's drawing shows: the best of the three sides counts
export function offBy(size, pic, pm) { if (!pic || size.some(v => v == null)) return null; const far = [[0, 1], [0, 2], [1, 2]].map(s => s.map(i => size[i]).sort((a, b) => b - a)).map(q => [0, 1].map(i => Math.abs(pic[i] - q[i]) > (pm?.[i] || 0) ? Math.abs(pic[i] - q[i]) / q[i] : 0)).map(v => Math.max(...v)); return Math.min(...far); }
// the last digit of a barcode is worked out from the others: a misread one shows
export function barcode(s) { const d = String(s).replace(/[\s-]/g, ''); if (!/^(\d{8}|\d{12,14})$/.test(d)) return false; const n = [...d].reverse().map(Number); return (10 - n.slice(1).reduce((a, v, i) => a + v * (i % 2 ? 1 : 3), 0) % 10) % 10 === n[0]; }
export function doubts(name, t) {
  const out = [], L = list(t.contents), n = pieces(t); if (t.product && !t.facts) out.push(`"${name}": the product "${t.product}" is not in products.json. Look it up (lookup FOLDER), or take the word out.`);
  if (t.sure && !SURE[t.sure]) out.push(`"${name}": "sure" is "exact", "line" or "kind".`); if (t.sure === 'exact' && !t.read) out.push(`"${name}": called exact, but "read" does not say what was read on it. Looks alone are never exact: write what is printed there, or "sure": "line".`);
  for (const c of list(t.codes)) if (/^[\d\s-]{8,17}$/.test(c) && !barcode(c)) out.push(`"${name}": ${c} is no valid barcode. A digit is probably misread.`);
  if (L.some(c => !c.name)) out.push(`"${name}": every line of "contents" needs a name.`); if (t.pieces && L.length && n !== t.pieces) out.push(`"${name}": the maker counts ${t.pieces} pieces, "contents" has ${n}. What is missing, or is it another edition?`);
  for (const c of L) { if (c.count !== undefined && !num(c.count)) out.push(`"${name}", ${c.name}: the count is not a number.`); if (list(c.sizes).length > 1 && c.count !== undefined && c.count % list(c.sizes).length) out.push(`"${name}", ${c.name}: ${c.count} pieces, but ${list(c.sizes).length} sizes.`); }
  for (const f of ['seen', 'there']) if (t[f] !== undefined && typeof t[f] === 'object') for (const k of Object.keys(t[f] || {})) if (!L.some(c => key(c.name) === key(k))) out.push(`"${name}": "${f}" names ${k}, which is not in "contents".`); if (L.length > 1 && [t.seen, t.there].some(v => typeof v === 'number')) out.push(`"${name}": several kinds inside, so "seen" and "there" need names: { "${L[0].name}": 5 }.`);
  if (t.store && !['box', 'contents'].includes(t.store)) out.push(`"${name}": "store" is "box" or "contents".`); if (t.store === 'contents' && !L.length) out.push(`"${name}": "store" says contents, but there are none in the list. It stays in its box.`);
  if ((t.contents || t.product) && /published|shop/.test(String(t.from || '')) && !t.source) out.push(`"${name}": no source for its size. Write the address of the page.`);
  return out;
}

// ---------------------------------------------------------------- what to search, and what never
const SECRET = /\b(medicines?|medications?|medikamente?|prescriptions?|passports?|certificates?|contracts?|invoices?|diary|diaries|bank statements?|tax(es)? papers?|love letters?)\b/i;
export const isPrivate = t => !!t.private || SECRET.test(`${t.name} ${t.group || ''} ${t.what || ''}`);
// brand, model, part number. No mail address, web address or serial number, and no word twice
export function words(t) { const s = [t.maker, t.product, t.model].filter(Boolean).join(' ').replace(/\S+@\S+|https?:\S+/g, ' ').replace(/\b(s\/n|sn|serial( ?(no|number|nr))?)\b[\s.:#]*\S*/gi, ' '), seen = new Set(); return s.split(/\s+/).filter(w => w && !seen.has(key(w)) && seen.add(key(w))).join(' '); }
export function toSearch(things) { const out = { known: [], search: [], none: [], hidden: [] }, by = new Map(); for (const t of Object.values(things)) { if (!t.product && !t.maker && !t.model) continue; if (isPrivate(t)) { out.hidden.push(t.name); continue; } const w = words(t), k = key(t.product || w); if (t.not_found) out.none.push([t.name, w]); else if (t.looked_up || t.source) out.known.push([t.name, w, t.looked_up || '']); else if (by.has(k)) by.get(k)[0].push(t.name); else { const e = [[t.name], w, t.sure || '']; by.set(k, e); out.search.push(e); } } return out; }

// ---------------------------------------------------------------- a 3D model of the thing: outline and height. The file is data from a stranger: only numbers are read from it
export function triangles(b) {
  const T = [], n = b.length > 84 ? b.readUInt32LE(80) : 0; if (b.length > 3e8) throw new Error('more than 300 MB'); if (n && 84 + 50 * n === b.length) { for (let i = 0, o = 96; i < n; i++, o += 50) T.push(Array.from({ length: 9 }, (_, k) => b.readFloatLE(o + 4 * k))); }
  else { const s = b.toString('latin1'); if (/^\s*solid/.test(s) && /\bvertex\b/.test(s)) { const v = [...s.matchAll(/\bvertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].map(m => [+m[1], +m[2], +m[3]]); for (let i = 0; i + 2 < v.length; i += 3) T.push([...v[i], ...v[i + 1], ...v[i + 2]]); } else if (/^v\s+[-\d.]/m.test(s) && /^f\s+\d/m.test(s)) { const V = [...s.matchAll(/^v\s+(\S+)\s+(\S+)\s+(\S+)/gm)].map(m => [+m[1], +m[2], +m[3]]); for (const m of s.matchAll(/^f\s+(.+)$/gm)) { const f = m[1].trim().split(/\s+/).map(q => V[parseInt(q, 10) - 1]); for (let i = 1; i + 1 < f.length; i++) if (f[0] && f[i] && f[i + 1]) T.push([...f[0], ...f[i], ...f[i + 1]]); } } else throw new Error('only STL and OBJ files can be read. STEP or 3MF: open it in a CAD program or a slicer, and save it as STL'); }
  if (!T.length || T.some(t => t.some(v => !Number.isFinite(v)))) throw new Error('the file is damaged or empty'); return T;
}
const SCALES = [[1, 'mm'], [25.4, 'inches'], [10, 'cm'], [1000, 'm']];
// the shadow of the thing as it lies, as one closed line round its middle, the long side along x. known: [length, width, height] to check the scale with. up: x, y or z
export function shape(T, knownSize, up) {
  const lo = [1e99, 1e99, 1e99], hi = [-1e99, -1e99, -1e99]; for (const t of T) for (let i = 0; i < 9; i++) { lo[i % 3] = Math.min(lo[i % 3], t[i]); hi[i % 3] = Math.max(hi[i % 3], t[i]); } const D = lo.map((v, i) => hi[i] - v); if (D.some(v => !(v > 0))) throw new Error('the model is flat');
  const K = (knownSize || []).filter(v => v != null), up3 = v => [...v].sort((a, b) => b - a), fit = f => Math.max(...up3(D).map((v, i) => Math.abs(v * f / up3(K)[i] - 1))), best = K.length === 3 ? SCALES.map(s => [fit(s[0]), ...s]).sort((a, b) => a[0] - b[0])[0] : null, checked = !!best && best[0] <= 0.1, f = checked ? best[1] : 1;
  const z = 'xyz'.indexOf(up) >= 0 && up ? 'xyz'.indexOf(up) : [0, 1, 2].sort((a, b) => checked ? Math.abs(D[a] * f - knownSize[2]) - Math.abs(D[b] * f - knownSize[2]) || D[a] - D[b] : D[a] - D[b])[0], [a, b] = [0, 1, 2].filter(i => i !== z), [x, y] = D[a] >= D[b] ? [a, b] : [b, a], flip = [[0, 1], [1, 2], [2, 0]].some(q => q[0] === x && q[1] === y) ? 1 : -1;      // seen from above, not as in a mirror
  const size = [D[x] * f, D[y] * f, D[z] * f], s = Math.max(size[0] / 600, 0.1), W = Math.ceil(size[0] / s) + 2, H = Math.ceil(size[1] / s) + 2, G = new Uint8Array(W * H), px = v => (v - lo[x]) * f / s + 1, py = v => (flip > 0 ? v - lo[y] : hi[y] - v) * f / s + 1;
  for (const t of T) { const P = [0, 3, 6].map(o => [px(t[o + x]), py(t[o + y])]), e = 1e-6, y0 = Math.max(0, Math.ceil(Math.min(...P.map(p => p[1])) - 0.5 - e)), y1 = Math.min(H - 1, Math.floor(Math.max(...P.map(p => p[1])) - 0.5 + e)); for (let j = y0; j <= y1; j++) { let l = 1e9, r = -1e9; for (let i = 0; i < 3; i++) { const [p, q] = [P[i], P[(i + 1) % 3]], Y = j + 0.5; if (Math.min(p[1], q[1]) > Y + e || Math.max(p[1], q[1]) < Y - e) continue; for (const X of Math.abs(p[1] - q[1]) < e ? [p[0], q[0]] : [p[0] + (q[0] - p[0]) * Math.max(0, Math.min(1, (Y - p[1]) / (q[1] - p[1])))]) { l = Math.min(l, X); r = Math.max(r, X); } } for (let i = Math.max(0, Math.ceil(l - 0.5 - e)); i <= Math.min(W - 1, Math.floor(r - 0.5 + e)); i++) G[j * W + i] = 1; } }
  // round the filled squares: every side between filled and empty, joined to closed lines; the biggest one is the outline
  const next = new Map(), on = (i, j) => i >= 0 && j >= 0 && i < W && j < H && G[j * W + i], add = (p, q) => { const k = p.join(); if (!next.has(k)) next.set(k, []); next.get(k).push(q); }; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (on(i, j)) { if (!on(i, j - 1)) add([i, j], [i + 1, j]); if (!on(i + 1, j)) add([i + 1, j], [i + 1, j + 1]); if (!on(i, j + 1)) add([i + 1, j + 1], [i, j + 1]); if (!on(i - 1, j)) add([i, j + 1], [i, j]); }
  let most = []; for (const k of [...next.keys()]) while (next.get(k)?.length) { const L = []; let p = k; while (next.get(p)?.length) { const q = next.get(p).pop(); L.push(q); p = q.join(); } if (L.length > 2 && (!most.length || Q.area(L) > Q.area(most))) most = L; }
  const outline = Q.simpler(most, Math.max(1, 0.25 / s)).map(([i, j]) => [+((i - 1) * s - size[0] / 2).toFixed(1), +((j - 1) * s - size[1] / 2).toFixed(1)]);
  return { size: size.map(v => +v.toFixed(1)), checked, unit: checked ? best[2] : 'not known', off: best ? +best[0].toFixed(3) : null, up: 'xyz'[z], outline };
}
export const shapeFile = f => String(f).replace(/\.(stl|obj)$/i, '') + '.outline.json';
export function readShape(J, t) { const m = t.model_3d; if (!m?.file) return null; const root = path.resolve(J.dir), f = path.resolve(root, shapeFile(m.file)); if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) return null; try { const s = JSON.parse(fs.readFileSync(f, 'utf8')); return s.checked || m.checked ? s : null; } catch { return null; } }
