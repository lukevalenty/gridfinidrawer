// Bins that people have already: a new layout must still hold in the same squares what the old one held. node old_bins.js
// old_bins.json: { kind: [[answers that differ from the kind's own, w, d], ...] }, made on 2026-12-26 with the layout before it. Only ever add
const path = require('path'), B = require(path.join(__dirname, '../bins.js')), O = require('./old_bins.json'); let n = 0; const wrong = [];
for (const [kind, l] of Object.entries(O)) for (const [P, w, d] of l) { n++; const x = B.look(B.make(kind, P, { w, d })).wrong.filter(q => q.what !== 'high'); if (x.length) wrong.push(`${kind} ${w} x ${d} ${JSON.stringify(P)}: ${x.map(q => `${q.what} ${q.need}, has ${q.have}`)}`); }
if (B.flatWay({ wide: 86, high: 54, thick: 8, way: 'auto' }, 55.6) !== 'stand' || B.flatWay({ wide: 86, high: 54, thick: 8, way: 'auto' }, 48) !== 'flat') wrong.push('bank cards: stand where 55.6 is free, lie where 48 is');
// packs whose drawer nobody has named are offered lying; standing ones have all their names in one row on the front
for (const n of ['Playing cards', 'Trading cards', 'Tea bags', 'Sticky notes']) { const b = B.make('upright', n), p = B.look(b); if (p.top > 6 * 7 + 4.6) wrong.push(`${n}: ${p.top} high, for a drawer nobody has named`); }
for (const [n, u] of [['Playing cards', 14], ['Trading cards', 15], ['Bank cards', 8], ['Tea bags', 13], ['Seed packets', 17]]) { const p = B.look(B.make('upright', n, { u, room: u * 7 - B.FLOOR })).plan; if (p[0] < 1 || p[3].length < 3 || p[3].some(t => t[1] > 9 || t[6] !== 0)) wrong.push(`${n}: not all names are on the front`); }
if (wrong.length) { console.error(`OLD BINS: ${wrong.length} of ${n} hold less than before\n  ` + wrong.slice(0, 20).join('\n  ')); process.exit(1); } console.log(`old bins: ${n} hold what they held`);
