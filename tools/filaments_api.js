// Bambu Lab's filaments: types, colors and product codes as listed in Bambu Studio. Made by tools/make_filaments.py; do not edit the tables by hand.
(function (root) {
'use strict';
/*DATA*/
const type = id => TYPES.find(t => t.id === id);
// one filament: {code, type (id), typeName, family, finish, name, hex, alpha, label: 'PLA Basic Cyan'}
const get = code => { const c = COLORS[code]; if (!c) return null; const t = type(c[0]); return { code, type: t.id, typeName: t.name, family: t.family, finish: t.finish, name: c[1], hex: c[2], alpha: c[3] || 1, label: `${t.name} ${c[1]}` }; };
const colorsOf = id => Object.keys(COLORS).filter(c => COLORS[c][0] === id).map(get);
// the types to offer on a printer, for the feet (soft) or for everything else
const typesFor = (bed, feet) => TYPES.filter(t => (t.family === 'TPU') === !!feet && (PRINTER[bed] || PRINTER.x1c).includes(t.id));
const has = (bed, id) => (PRINTER[bed] || PRINTER.x1c).includes(id);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => { const [r, g, l] = rgb(a), [R, G, L] = rgb(b), m = (r + R) / 2; return (2 + m / 256) * (r - R) ** 2 + 4 * (g - G) ** 2 + (2 + (255 - m) / 256) * (l - L) ** 2; };
// the closest color among some types
const nearest = (hex, ids) => ids.flatMap(colorsOf).reduce((a, c) => a && dist(a.hex, hex) <= dist(c.hex, hex) ? a : c, null);
const api = { TYPES, COLORS, PRINTER, type, get, colorsOf, typesFor, has, nearest };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Filaments = api;
})(typeof self !== 'undefined' ? self : this);
