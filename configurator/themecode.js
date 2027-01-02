// What a theme looks like in a link and in the code on the back: small numbers from a table instead of words (theming.js: pack gives the words). A plain theme takes about 6 digits of a QR code.
//   ThemeCode.put(w, text), get(r) -> text        w, r: writer and reader of sharecode.js        ThemeCode.fits(text): it comes back unchanged
// themecodes.js has the table: [id, [knobs]] with each knob as [id, how many choices] or [id, from, step, how many]. Once links are out it only ever grows at its end: tools/theme_codes.mjs writes it, tests/themegeo_test.js checks it.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, TABLE = () => node ? require('./themecodes.js') : root.ThemeCodes, Theming = () => node ? require('./theming.js') : root.Theming, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const ONE = [['handle', [undefined, 'plain', 'pattern']], ['scoop', [undefined, 'plain', 'front', 'pattern']], ['relief', [undefined, 1, 2, 0]], ['round', [undefined, 'none']], ['sides', [undefined, 'things', 'none']], ['most', [undefined, 2, 3, 4, 5, 6, 7, 8]], ['open', [undefined, 1, 2]], ['behind', [undefined, 'none']]];
const word = (w, s) => { w.num(s.length, 64); for (const c of s) w.put(ABC.indexOf(c), 64); }, unword = r => Array.from({ length: r.num(64) }, () => ABC[r.get(64)]).join(''), plain = s => typeof s === 'string' && [...s].every(c => ABC.includes(c));
// a seed that is a text is mostly numbers in base 36 with _ between them (a place, a moment): each as so many bits
const size = n => n.toString(2).length, seedIn = (w, s) => { const L = s.split('_'); w.num(L.length, 16); for (const q of L) { const m = /^(-?)([0-9a-z]{1,9})$/.exec(q), n = m ? parseInt(m[2], 36) : -1, ok = n >= 0 && n < 2 ** 40 && n.toString(36) === m[2] && !(m[1] && !n); if (!ok) { w.put(0, 3); word(w, q); continue; } w.put(m[1] ? 2 : 1, 3); const b = size(n); w.put(b - 1, 40); w.put(Math.floor(n / 2 ** 20), 2 ** Math.max(0, b - 20)); w.put(n % 2 ** 20, 2 ** Math.min(20, b)); } };
const seedOut = r => Array.from({ length: Math.min(2000, r.num(16)) }, () => { const k = r.get(3); if (!k) return unword(r); const b = r.get(40) + 1, hi = r.get(2 ** Math.max(0, b - 20)), n = hi * 2 ** 20 + r.get(2 ** Math.min(20, b)); return (k === 2 ? '-' : '') + n.toString(36); }).join('_');
const whole = (w, n) => { const b = size(n); w.put(b - 1, 20); w.put(n, 2 ** b); }, unwhole = r => r.get(2 ** (r.get(20) + 1));
const levels = k => k.length === 2 ? k[1] : k[3], at = (k, v) => k.length === 2 ? Number.isInteger(v) && v >= 0 && v < k[1] ? v : -1 : typeof v === 'number' ? (i => i >= 0 && i < k[3] && Math.abs(k[1] + i * k[2] - v) < 1e-6 ? i : -1)(Math.round((v - k[1]) / k[2])) : -1, of = (k, i) => k.length === 2 ? i : Math.round((k[1] + i * k[2]) * 1000) / 1000;
function putOne(w, r) {
  const T = TABLE(), i = T.findIndex(t => t[0] === r.id); w.num(i + 1, 128); if (i < 0) word(w, r.id); w.num((r.v || 1) - 1, 2);
  if (Array.isArray(r.pal)) { w.put(1, 2); w.num(r.pal.length, 8); for (const c of r.pal) { const n = /^[1-9]\d{4}$/.test(c); w.put(n ? 0 : 1, 2); if (n) { w.put(+c - 10000, 90000); } else w.text(c); } } else { w.put(0, 2); w.num(r.pal || 0, 8); }
  if (typeof r.seed === 'string') { w.put(1, 2); seedIn(w, r.seed); } else { w.put(0, 2); whole(w, r.seed || 0); }
  const K = i < 0 ? [] : T[i][1], rest = {}, set = K.map(() => -1); for (const [k, v] of Object.entries(r.knobs || {})) { const n = K.findIndex(q => q[0] === k), x = n < 0 ? -1 : at(K[n], v); if (x < 0) rest[k] = v; else set[n] = x; } const some = set.some(x => x >= 0), more = Object.entries(rest);
  w.put(some ? more.length ? 2 : 1 : more.length ? 3 : 0, 4); if (some) K.forEach((k, n) => { w.put(set[n] < 0 ? 0 : 1, 2); if (set[n] >= 0) w.put(set[n], levels(k)); }); if (more.length) { w.num(more.length, 4); for (const [k, v] of more) { word(w, k); w.put(typeof v === 'number' ? 1 : 0, 2); w.text(String(v)); } }
  // (most often nothing, or only the fronts, with as many colors as the printer holds)
  const has = ONE.filter(([k]) => r[k] !== undefined), usual = has.every(([k]) => k === 'round' || k === 'most'); w.put(usual ? 1 : 0, 2); for (const [k, l] of ONE) if (!usual || k === 'round' || k === 'most') { const i = Math.max(0, l.indexOf(r[k])); if (k === 'most') { w.put(i === 3 ? 1 : i ? 2 : 0, 3); if (i && i !== 3) w.put(i, l.length); } else w.put(i, l.length); }
}
function getOne(r) {
  const T = TABLE(), i = r.num(128) - 1, o = { id: i < 0 ? unword(r) : (T[i] || [''])[0], v: r.num(2) + 1 }; if (!o.id) throw new Error('a newer theme');
  o.pal = r.get(2) ? Array.from({ length: Math.min(Theming().PLACES, r.num(8)) }, () => r.get(2) ? r.text() : String(r.get(90000) + 10000)) : r.num(8); o.seed = r.get(2) ? seedOut(r) : unwhole(r); o.knobs = {};
  const how = r.get(4); if (how === 1 || how === 2) for (const k of T[i][1]) if (r.get(2)) o.knobs[k[0]] = of(k, r.get(levels(k))); if (how > 1) for (let n = Math.min(20, r.num(4)); n > 0; n--) { const k = unword(r), d = r.get(2), v = r.text(); o.knobs[k] = d ? +v : v; }
  const usual = r.get(2); for (const [k, l] of ONE) if (!usual || k === 'round' || k === 'most') { let i; if (k === 'most') { const j = r.get(3); i = j === 1 ? 3 : j ? r.get(l.length) : 0; } else i = r.get(l.length); if (l[i] !== undefined) o[k] = l[i]; } return o;
}
function put(w, s) {
  const t = Theming().unpack(s) || {}, one = Theming().apart(t), x = (t.coarse ? 1 : 0) + (t.own ? 2 : 0); w.put(t.id ? 1 : 0, 2); if (t.id) putOne(w, t); const more = !!t.wall || one.length > 0 || x > 0; w.put(more ? 1 : 0, 2); if (!more) return;
  w.put(t.wall ? 1 : 0, 2); if (t.wall) t.wall.forEach((v, i) => { const n = Math.round(i < 4 ? v * 10 : v); w.put(n < 0 ? 1 : 0, 2); w.num(Math.abs(n), i < 4 ? 1024 : 4); }); w.num(one.length, 4); for (const [k, r] of one) { w.num(+k, 8); putOne(w, r); } w.put(x, 4); if (x & 1) word(w, t.coarse); if (x & 2) word(w, t.own);
}
function get(r) {
  const t = r.get(2) ? getOne(r) : {}; if (r.get(2)) { if (r.get(2)) t.wall = [0, 1, 2, 3, 4, 5].map(i => { const m = r.get(2) ? -1 : 1, n = m * r.num(i < 4 ? 1024 : 4); return i < 4 ? n / 10 : n; }); const n = Math.min(120, r.num(4)); if (n) { t.one = {}; for (let i = 0; i < n; i++) { const k = r.num(8); t.one[k] = getOne(r); } } const x = r.get(4); if (x & 1) t.coarse = unword(r); if (x & 2) t.own = unword(r); } return Theming().pack(t);
}
// (what somebody wrote by hand, or from a newer page, may not come back as it was: then it is no theme)
const fits = s => { if (typeof s !== 'string' || !s || s.length > Theming().LONGEST) return false; const t = Theming().unpack(s); return !!t && Theming().pack(t) === s && [t, ...Object.values(t.one || {})].every(r => !r.id || plain(r.id) && (typeof r.seed !== 'string' || plain(r.seed))); };
const api = { put, get, fits }; if (node) module.exports = api; else root.ThemeCode = api;
})(typeof self !== 'undefined' ? self : this);
