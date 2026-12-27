// Bambu Lab's filaments: types, colors and product codes as listed in Bambu Studio. Made by tools/make_filaments.py; do not edit the tables by hand.
(function (root) {
'use strict';
/*DATA*/
const node = typeof module !== 'undefined' && module.exports, MAKERS = node ? require('./filaments_data.js') : root.FilamentsData, Printers = node ? require('./printers.js') : root.Printers;
// ---- Other makers' (filaments_data.js) and those of any brand. A type has the maker in its name; brand, material (ASA counts as ABS for what holds together), sku: the maker's product code, orca: OrcaSlicer's preset.
// Codes: PR:pla:galaxy-black (maker, line, color), any:pla:black, and my:PLA:ff8800:Name for one that somebody typed in: that one says everything itself
const ANY = [['pla', 'PLA', 'PLA', 'basic'], ['petg', 'PETG', 'PETG', 'petg'], ['abs', 'ABS', 'ABS', 'basic'], ['asa', 'ASA', 'ASA', 'basic'], ['tpu', 'TPU', 'TPU', 'matte']]
  .map(([k, n, f, l]) => [k, n, f, l, '', '', 'White~ffffff|Black~000000|Gray~8a8d91|Silver~c4c7ca|Red~c62828|Orange~f27321|Yellow~f5c518|Green~2f9e44|Light Blue~4fa8e0|Blue~1f4fa3|Purple~6b3fa0|Pink~f08cb4|Brown~7a4a2b|Beige~e3d3b4']);
const MORE = new Map(), LINES = [], kin = f => f === 'ASA' ? 'ABS' : f, slug = s => s.replace(/\+/g, ' plus ').normalize('NFKD').replace(/[^\x00-\x7f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const m of [...MAKERS, { id: 'any', b: '', l: ANY }]) for (const [k, n, f, finish, note, orca, colors] of m.l) {
  const t = { id: `${kin(f)}:${m.id}:${k}`, name: m.b ? `${m.b} ${n}` : n, line: n, brand: m.b, maker: m.id, material: f, family: kin(f), finish, tier: 1, ...(note ? { note } : {}), ...(orca ? { orca } : {}), codes: [] }, seen = new Map(); LINES.push(t);
  for (const c of colors.split('|')) { const [name, hex, sku, alpha] = c.split('~'), s = slug(name), i = (seen.get(s) || 0) + 1; seen.set(s, i); const code = `${m.id}:${k}:${s}${i > 1 ? '-' + i : ''}`; t.codes.push(code); MORE.set(code, [t, name, '#' + hex, +alpha || 1, sku || '']); }
}
const FAMILY = { PLA: 'basic', PETG: 'petg', ABS: 'basic', ASA: 'basic', TPU: 'matte' }, MINE = Object.keys(FAMILY).map(f => ({ id: `${kin(f)}:my:${f.toLowerCase()}`, name: f, line: f, brand: 'My own', maker: 'my', material: f, family: kin(f), finish: FAMILY[f], tier: 9, codes: [] }));
const tidy = n => String(n || '').replace(/[\u0000-\u001f<>:]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
const mine = (material, hex, name) => `my:${FAMILY[material] ? material : 'PLA'}:${/^#?[0-9a-f]{6}$/i.test(hex) ? hex.replace('#', '').toLowerCase() : '888888'}:${tidy(name)}`;
const typed = code => { const m = /^my:(PLA|PETG|ABS|ASA|TPU):([0-9a-f]{6}):([^<>:\u0000-\u001f]{0,40})$/.exec(code); return m && MINE.find(t => t.material === m[1]) && [MINE.find(t => t.material === m[1]), m[3] || `${m[1]} #${m[2]}`, '#' + m[2], 1, '']; };
const more = code => MORE.get(code) || (typeof code === 'string' ? typed(code) : null), known = code => typeof code === 'string' && (Object.prototype.hasOwnProperty.call(COLORS, code) || !!more(code));
const byId = new Map([...LINES, ...MINE].map(t => [t.id, t]));
const type = id => TYPES.find(t => t.id === id) || byId.get(id);
// one filament: {code, type (id), typeName, family, finish, name, hex, alpha, label: 'PLA Basic Cyan'}
const get = code => {
  const c = Object.prototype.hasOwnProperty.call(COLORS, code) && COLORS[code]; if (!c) { const m = more(code); return m ? { code, type: m[0].id, typeName: m[0].name, family: m[0].family, material: m[0].material, finish: m[0].finish, name: m[1], hex: m[2], alpha: m[3], label: m[0].maker === 'my' ? `${m[1]}${m[1].toUpperCase().includes(m[0].material) ? '' : ` ${m[0].material}`}` : `${m[0].name} ${m[1]}`, brand: m[0].brand, maker: m[0].maker, sku: m[4], ...(m[0].orca ? { orca: m[0].orca } : {}) } : null; }
  const t = type(c[0]); return { code, type: t.id, typeName: t.name, family: t.family, finish: t.finish, name: c[1], hex: c[2], alpha: c[3] || 1, label: `${t.name} ${c[1]}` }; };
const colorsOf = id => (byId.get(id) ? byId.get(id).codes : Object.keys(COLORS).filter(c => COLORS[c][0] === id)).map(get);
// a printer of another maker than Bambu Lab: which filaments it starts with
const HOME = { Prusa: 'PR', Creality: 'CR', Snapmaker: 'SM', Anycubic: 'AC', Elegoo: 'EL', Qidi: 'QI', Flashforge: 'FF' }, other = bed => !!(bed && Printers.get(bed));
const home = bed => { const p = Printers.get(bed); return p && HOME[p.b] || (p ? 'any' : 'bambu'); };
// the types a printer starts with, for the feet (soft) or for everything else; any other filament can be chosen as well
const typesFor = (bed, feet) => other(bed) ? [...LINES.filter(t => t.maker === home(bed)), ...LINES.filter(t => t.maker === 'any' && home(bed) !== 'any')].filter(t => (t.family === 'TPU') === !!feet) : TYPES.filter(t => (t.family === 'TPU') === !!feet && (PRINTER[bed] || PRINTER.x1c).includes(t.id));
// (what somebody chose is never exchanged, but for Bambu Lab's own filaments on a printer of theirs that has no settings for them)
const has = (bed, id) => other(bed) || byId.has(id) || (PRINTER[bed] || PRINTER.x1c).includes(id);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => { const [r, g, l] = rgb(a), [R, G, L] = rgb(b), m = (r + R) / 2; return (2 + m / 256) * (r - R) ** 2 + 4 * (g - G) ** 2 + (2 + (255 - m) / 256) * (l - L) ** 2; };
// the closest color among some types
const nearest = (hex, ids) => ids.flatMap(colorsOf).reduce((a, c) => a && dist(a.hex, hex) <= dist(c.hex, hex) ? a : c, null);
// what a piece starts with (a product code of Bambu Lab's) as a filament of this printer's maker: the closest color of its ordinary line, or one of any brand if that has nothing like it
// (by eye: in Lab, where a gray that turns brown counts double)
const lab = h => { const [r, g, b] = rgb(h).map(v => v / 255).map(v => v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92), f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const seen = (a, b) => { const [l, m, n] = lab(a), [L, M, N] = lab(b), c = Math.hypot(m, n), C = Math.hypot(M, N); return Math.hypot(l - L, m - M, n - N) + 2 * Math.max(0, Math.min(1, (18 - Math.min(c, C)) / 18)) * Math.abs(c - C); };
const closest = (hex, id) => colorsOf(id).filter(c => c.alpha === 1).map(c => [seen(c.hex, hex), c]).sort((a, b) => a[0] - b[0]).map(x => x[1])[0] || null;
const START = new Map(), start = (code, bed) => {
  if (!other(bed)) return code; const h = home(bed), k = h + code; if (START.has(k)) return START.get(k);
  const f = get(code), word = f.name.toLowerCase().split(' ').pop(), one = m => LINES.find(t => t.maker === m && t.family === f.family), best = t => !t ? null : colorsOf(t.id).filter(c => c.alpha === 1 && !/clear|transparent|translucent|natural|wood|skin|glow/i.test(c.name)).map(c => [seen(c.hex, f.hex) - (word && c.name.toLowerCase().replace(/grey/g, 'gray').split(/[^a-z]+/).includes(word) ? 22 : 0), c.code]).sort((a, b) => a[0] - b[0])[0], a = best(one(h)), b = best(one('any'));
  const c = (!a || a[0] > 22 && a[0] > b[0] ? b : a)[1]; START.set(k, c); return c; };
const api = { TYPES, COLORS, PRINTER, MAKERS, LINES, MINE, type, get, known, mine, colorsOf, typesFor, has, nearest, closest, dist, home, other, start, codesOf: maker => LINES.filter(t => t.maker === maker).flatMap(t => t.codes) };
if (node) module.exports = api; else root.Filaments = api;
})(typeof self !== 'undefined' ? self : this);
