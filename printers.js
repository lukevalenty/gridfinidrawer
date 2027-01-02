// Every printer the page knows: Bambu Lab's (the table in fit.js) and those of other makers (printers_data.js), finding one by what people type, and printers that are not in the list.
// A printer that is not listed is a key that says it all: own-WIDTH-DEPTH-HEIGHT-WAY-SPOOLS-FLAGS, way h (by hand), c (changer) or t (several toolheads), flags t (PLA and soft TPU in one part) and
// e (enclosed), e.g. own-256-256-250-c-4-e. So it works in a saved design on any device; the name a person gives it stays on their own (names).
// Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, LIST = node ? require('./printers_data.js') : root.PrintersData;
const by = new Map(LIST.map(p => [p.k, p])), names = {};
const WAY = { h: 'hand', c: 'changer', t: 'heads' }, own = new Map();
function parse(key) {
  if (own.has(key)) return own.get(key);
  const m = /^own-(\d{2,4})-(\d{2,4})-(\d{2,4})-([hct])-(\d{1,2})-([te]*)$/.exec(typeof key === 'string' ? key : ''); if (!m) return null;
  const [w, d, h] = m.slice(1, 4).map(Number), n = m[4] === 'h' ? 1 : +m[5]; if (w < 100 || d < 100 || h < 60 || w > 1000 || d > 1000 || h > 2000 || n < 1 || n > 24) return null;
  const p = { k: key, b: '', get n() { return names[key] || `${w} × ${d} mm printer`; }, w, d, h, way: WAY[m[4]], places: n, most: n, own: true, slicers: [], also: [], rank: 9 };
  if (m[6].includes('t') && p.way === 'heads') p.mix = 1; if (m[6].includes('e')) p.closed = 1; own.set(key, p); return p;
}
const clampTo = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(+v) || lo));
const ownKey = o => `own-${clampTo(o.w, 100, 1000)}-${clampTo(o.d, 100, 1000)}-${clampTo(o.h, 60, 2000)}-${{ hand: 'h', changer: 'c', heads: 't' }[o.way] || 'h'}-${o.way === 'hand' ? 1 : clampTo(o.places || 4, 1, 24)}-${o.mix && o.way === 'heads' ? 't' : ''}${o.closed ? 'e' : ''}`;
const get = k => by.get(k) || parse(k);
// the entry for fit.js: BEDS
function bed(p) {
  const b = { w: p.w, d: p.d, h: p.h, brand: p.b, profile: null };
  Object.defineProperty(b, 'name', { enumerable: true, get: () => p.b ? `${p.b} ${p.n}` : p.n });
  for (const k of ['no', 'plate', 'at']) if (p[k]) b[k] = p[k];
  if (p.mix) b.mixes = true; if (p.way === 'hand') b.hand = true;
  if (p.way === 'heads' && !p.part && p.places > 1) b.auto = { joint_marks: 'color' };
  return b;
}
// Two toolheads and no more: a part with rubber in it takes both, so nothing on it can have a color of its own
const pair = k => { const p = get(k); return !!p && p.way === 'heads' && p.places === 2; };
// ---- Bambu Lab's, for the search. More words for them than their names; rank 1: shown first
const BAMBU = { p1s: [1, ['p1s combo']], a1: [1, ['a1 combo']], a1mini: [1, ['a1 mini', 'mini']], p2s: [1, []], h2d: [2, []], h2s: [2, []], h2c: [2, []], h3c: [2, []], x1: [2, ['x1c', 'x1 carbon', 'x1 combo']], x1e: [3, []], p1p: [2, []], a2l: [2, []], h2dp: [3, ['h2d pro']], p3c: [2, []], x2d: [2, []] };
let all = null;
// beds: Fit.BEDS. [{ k, b, n, rank, also }], Bambu Lab's first
const everyone = beds => all || (all = [...Object.keys(beds).filter(k => !by.has(k) && !/^own-/.test(k)).map(k => ({ k, b: 'Bambu Lab', n: beds[k].name.replace('Bambu Lab ', ''), rank: (BAMBU[k] || [3])[0], also: (BAMBU[k] || [0, []])[1] })), ...LIST]);
const canon = s => String(s).toLowerCase().normalize('NFKD').replace(/\+/g, 'plus').replace(/[^a-z0-9]/g, '');
let index = null;
const SHORT = { bambu: 'Bambu Lab', bambulab: 'Bambu Lab', bbl: 'Bambu Lab', anker: 'AnkerMake', eufymake: 'AnkerMake', eufy: 'AnkerMake', prusaresearch: 'Prusa', originalprusa: 'Prusa', twotrees: 'Two Trees', wiiboox: '' };
function find(beds, q, max = 12) {
  const c = canon(q); if (!c) return [];
  if (!index) index = everyone(beds).map(p => { const n = canon(p.n), b = canon(p.b), words = [...new Set([n, ...(p.also || []).map(canon), ...(p.same || []).map(canon)])]; return { p, n, b, words, whole: b + ' ' + words.join(' ') }; });
  const parts = String(q).toLowerCase().split(/[\s,/_-]+/).map(canon).filter(Boolean), hits = [];
  for (const e of index) {
    const rest = c.startsWith(e.b) ? c.slice(e.b.length) : Object.keys(SHORT).filter(s => canon(SHORT[s]) === e.b && c.startsWith(s)).map(s => c.slice(s.length)).sort((a, b) => a.length - b.length)[0];
    let s = 99; const say = v => { if (v < s) s = v; };
    for (const w of rest !== undefined && rest !== c ? [c, rest] : [c]) { if (!w) { say(5); continue; } if (e.n === w) say(0); else if (e.words.includes(w)) say(1); else if (e.n.startsWith(w)) say(2); else if (e.words.some(x => x.startsWith(w))) say(3); else if (w.length > 1 && e.n.includes(w)) say(4); }
    if (s > 5 && parts.length && parts.every(x => e.whole.includes(x))) say(6);
    if (c.length > 2 && e.b.startsWith(c) || SHORT[c] && canon(SHORT[c]) === e.b) s = 2;      // (only the maker: all of its printers, the usual ones first)
    if (s < 99) hits.push([s, e.p.rank || 3, e.n.length, e.p]);
  }
  return hits.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).slice(0, max).map(h => h[3]);
}
// how many letters differ, up to 3
function off(a, b) { if (Math.abs(a.length - b.length) > 2) return 3; let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; } return r[b.length]; }
// nothing found: what somebody may have meant, with one or two letters wrong
function meant(beds, q, max = 12) {
  const parts = String(q).toLowerCase().split(/[\s,/_-]+/).map(canon).filter(Boolean), names = [...new Map([...brands(beds).map(b => [canon(b.name), b.name]), ...Object.entries(SHORT).filter(s => s[1])])]; let best = null;
  for (let n = 1; n <= parts.length; n++) { const w = parts.slice(0, n).join(''); if (w.length > 3) for (const [k, name] of names) { const d = off(w, k); if (d <= (w.length > 6 ? 2 : 1) && (!best || d < best.d)) best = { d, name, rest: parts.slice(n).join(' ') }; } }
  const hits = best ? find(beds, `${best.name} ${best.rest}`, max) : []; if (hits.length) return hits; if (best) return find(beds, best.name, max);
  const c = canon(q); return c.length < 4 ? [] : everyone(beds).map(p => [Math.min(...[canon(p.n), canon(p.b + p.n), ...(p.also || []).map(canon)].map(w => off(c, w))), p.rank || 3, p]).filter(x => x[0] <= (c.length > 6 ? 2 : 1)).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, max).map(x => x[2]);
}
// makers in the order of the list, with how many printers each has
function brands(beds) { const m = new Map(); for (const p of everyone(beds)) { if (!m.has(p.b)) m.set(p.b, []); m.get(p.b).push(p); } return [...m].map(([name, printers]) => ({ name, printers })); }
// ---- words that differ from maker to maker. unit: the device that changes filaments
const unit = (k, bambu) => { const p = get(k); return !p ? bambu || 'AMS' : p.unit || (p.way === 'heads' ? 'toolheads' : 'filament changer'); };
// what one spool place is called when there is only one: "no AMS", "no MMU3"
const without = k => { const p = get(k); return !p ? 'no AMS' : p.way === 'changer' ? `no ${unit(k)}` : 'one color'; };
// whether the changer comes with it, for somebody who has not said: always there or in the usual kit
const usual = k => { const p = get(k); return !p || p.way !== 'changer' || p.sold !== 'extra'; };
const places = k => { const p = get(k); return !p ? null : { places: p.way === 'changer' && p.sold === 'extra' ? 1 : p.places, most: Math.max(p.most, p.places), sure: true }; };
const api = { LIST, get, pair, bed, parse, ownKey, names, everyone, find, meant, brands, canon, unit, without, usual, places };
if (node) module.exports = api; else root.Printers = api;
})(typeof self !== 'undefined' ? self : this);
