// Arrangements of several cabinets, apart from the page: keeping one tidy, changing its cabinets, making them fit and match, and the link that holds all of it. The page Arrange
// (arrange.js), the plain settings (plain.js) and the command line (tools/cabinet.js) use this. Nothing here touches the page. Runs in node too.
// An arrangement: {v: 1, id, name, at, cabs: [{id, name, who, state, from}], cols: [[number in cabs, bottom first]]}. Two of the same share one entry in cabs.
//   Sets(() => design rules (design.js), () => looks.js)
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, from = (f, n) => node ? require(f) : root[n];
const Rules = from('./rules.js', 'Rules'), Design = from('./design.js', 'Design'), ShareCode = from('./sharecode.js', 'ShareCode');
const Together = () => node ? require('./together.js') : root.Together;        // (the page loads it later)
const MOST = { cols: 12, high: 12, cabs: 60, designs: 36 };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), copy = o => JSON.parse(JSON.stringify(o)), plain = t => Design.plainText(String(t || ''));
const goodCab = c => c && typeof c === 'object' && c.state && typeof c.state === 'object';
const goodId = v => typeof v === 'string' && /^[\w-]{1,60}$/.test(v);        // (a regular expression alone takes undefined for a word)
const tidyCab = c => ({ id: goodId(c.id) ? c.id : newId(), name: plain(c.name) || 'Cabinet', who: plain(c.who).slice(0, 40), state: c.state, from: goodId(c.from) ? c.from : '', at: Number(c.at) || 0 });      // at: when it was taken from there or changed here
function tidy(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.cabs) || !Array.isArray(s.cols) || !s.cabs.every(goodCab)) return null;
  const cabs = s.cabs.slice(0, MOST.designs).map(tidyCab); let n = 0;
  const cols = s.cols.filter(Array.isArray).slice(0, MOST.cols).map(c => c.filter(i => Number.isInteger(i) && i >= 0 && i < cabs.length && ++n <= MOST.cabs).slice(0, MOST.high)).filter(c => c.length);
  return prune({ v: 1, id: goodId(s.id) ? s.id : newId(), name: plain(s.name), at: Number(s.at) || 0, ...(s.plugs === true ? { plugs: true } : {}), cabs, cols });
}
// designs that stand nowhere go; the numbers follow
function prune(s) { const used = [...new Set(s.cols.flat())].sort((a, b) => a - b); return { ...s, cabs: used.map(i => s.cabs[i]), cols: s.cols.filter(c => c.length).map(c => c.map(i => used.indexOf(i))) }; }
const sameCab = (a, b) => a.name === b.name && a.who === b.who && JSON.stringify(a.state) === JSON.stringify(b.state);
// how to say which one is meant: by its name, and where it stands if there are several
const nth = n => ['1st', '2nd', '3rd'][n - 1] || n + 'th', cabAt = ([c, r], s) => s.cabs[s.cols[c][r]];
const where = ([c, r], s) => [s.cols.length > 1 ? `${nth(c + 1)} stack` : '', s.cols[c].length > 1 ? r === 0 ? 'at the bottom' : r === s.cols[c].length - 1 ? 'on top' : `${nth(r + 1)} from below` : ''].filter(Boolean).join(', ') || 'alone';
function call(at, s) { const n = cabAt(at, s).name, twin = s.cols.flat().filter(i => s.cabs[i].name === n).length > 1; return twin ? `${n} (${where(at, s)})` : n; }
const told = (t, cells, s) => t.replace(/\{(\d)\}/g, (_, i) => cells[i] ? call(cells[i], s) : '');
const badOf = b => b.issues.filter(i => i.level === 'bad').length;

function Sets(design, looks) {
  const read = o => { try { return design().read(o); } catch (_) { return null; } }, bare = st => { const { preset, name, ...o } = design().write(st); return o; };
  const codeOf = c => { const st = read({ ...c.state, name: '' }); return st ? ShareCode.same(design().forLink(st, '')) : ''; };
  // the cabinets as settings
  const known = new Map();             // a state's text -> {st, get, size, code}
  function facts(c) {
    const key = JSON.stringify(c.state); let k = known.get(key);
    if (!k) { const st = read(c.state); k = st ? { st, get: Rules.valueOf(design(), st), code: codeOf(c) } : null; if (k) k.size = Together().size(k.get); known.set(key, k); if (known.size > 200) known.delete(known.keys().next().value); }
    return k;
  }
  const board = s => { try { return Together().board(s.cols.map(c => c.map(i => facts(s.cabs[i]).get))); } catch (e) { console.error(e); return { issues: [], keys: {}, from: {}, joints: [], place: s.cols.map(() => []), size: [0, 0, 0] }; } };
  // new settings for the cabinets at some places; others of the same design stay as they are. changes: [[cells, cab => cab], ...]
  function altered(s0, changes) {
    const s = copy(s0);
    for (const [cells, f] of changes) {
      const by = new Map(); for (const [c, r] of cells) { const i = s.cols[c][r]; if (!by.has(i)) by.set(i, []); by.get(i).push([c, r]); }
      for (const [i, at] of by) {
        const all = s.cols.flat().filter(x => x === i).length === at.length, now = tidyCab({ ...f(copy(s.cabs[i])), id: all ? s.cabs[i].id : '' });
        let to = s.cabs.findIndex((x, k) => k !== i && sameCab(x, now)); if (to < 0) { if (all) { s.cabs[i] = now; continue; } s.cabs.push(now); to = s.cabs.length - 1; }
        for (const [c, r] of at) s.cols[c][r] = to;
      }
    }
    return prune(s);
  }
  const withParams = (c, params) => { const st = read(c.state); Object.assign(st.params, params); return { ...c, state: bare(read({ ...design().write(st) })) }; };
  const byFix = f => f.changes.map(x => [x.cells, c => withParams(c, x.params)]);
  const printed = s => s.cabs.filter(c => { const f = facts(c); return f && Rules.prints(f.get, f.st.bed); }).length === s.cabs.length;
  // everything that can be made to fit, in one step: for each thing the first way that is offered and leaves every part printable, else the first one.
  // null: there is nothing to do. done: what was changed, in words
  function fitAll(s0, b = board(s0)) {
    let s = s0; const done = [], end = Date.now() + 2500;        // (a link that anybody made must not keep the page busy)
    for (let k = 0; k < 30 && badOf(b) && Date.now() < end; k++) {
      let next = null; const can = printed(s);
      for (const i of b.issues) if (i.level === 'bad') { const ways = i.fixes.map(f => { const n = altered(s, byFix(f)); return { n, m: board(n), t: f.text }; }).filter(w => badOf(w.m) < badOf(b)); if (ways.length) { const w = can && ways.find(x => printed(x.n)) || ways[0]; next = w; done.push(told(w.t, i.cells, s)); break; } }
      if (!next) break; s = next.n; b = next.m;
    }
    return s === s0 ? null : { set: s, left: badOf(b), done };
  }
  // what makes them look like one piece (looks.js). ask: a choice of its own, never made without asking
  const offers = (s, sel) => looks().offers(s, facts, board, altered, sel);
  function lookAll(s, sel) { const done = []; for (let k = 0; k < 8; k++) { const o = offers(s, sel).find(x => !x.ask); if (!o) break; const n = altered(s, o.changes); if (JSON.stringify([n.cols, n.cabs.map(c => c.state)]) === JSON.stringify([s.cols, s.cabs.map(c => c.state)])) break; s = n; done.push(o.text); } return { set: s, done }; }
  // ---- a link with the whole arrangement: #s-1-<stacks>-<name>-<design>-<design>...-<checksum>
  // stacks: one character per cabinet (its number among the designs), bottom first, _ between stacks. name: UTF-8 as base64url. RULE: links with 1 must open forever.
  const D36 = '0123456789abcdefghijklmnopqrstuvwxyz', sumOf = s => { let h = 7; for (const c of s) h = (h * 131 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, '0'); };
  const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '.').replace(/\//g, '~').replace(/=/g, ''), un64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\./g, '+').replace(/~/g, '/')), c => c.charCodeAt(0)));
  // Version 2 (linkmodel.js): #s-<code>, one code for all of it. Version 1 stays for what it cannot say
  const Short = () => node ? require('./linkmodel.js') : root.LinkModel, linked = s => s.cabs.map(c => ShareCode.madeWith(c.state) < ShareCode.NOW ? design().asMade({ ...c.state, name: c.name }, c.who) : design().forLink(read({ ...c.state, name: c.name }), c.who));      // (an older cabinet stays one)
  // epoch: only by these rules (0: always the same code for the same arrangement)
  function encode(s, epoch) {
    try { return Short().encodeSet({ name: s.name, plugs: s.plugs === true, cols: s.cols, cabs: linked(s) }, epoch); } catch (_) { /* version 1 */ }
    const body = [s.cols.map(c => c.map(i => D36[i]).join('')).join('_'), b64(s.name), ...s.cabs.map(c => ShareCode.encode(design().forLink(read({ ...c.state, name: c.name }), c.who)))].join('-');
    return `1-${body}-${sumOf(body)}`;
  }
  function decode(t) {
    const short = Short().findSet(t); if (short) return checked(short, short.cabs);
    const m = /#?\bs-(\d+)-([0-9A-Za-z._~-]+)/.exec(String(t).slice(0, 60000)); if (!m) return null; if (m[1] !== '1') throw new Error('newer');
    const p = m[2].replace(/\.$/, '').split('-'), sum = p.pop(); if (p.length < 3 || sumOf(p.join('-')) !== sum) throw new Error('damaged');
    const designs = p.slice(2).map(c => ShareCode.decode(c)); let name = ''; try { name = un64(p[1]); } catch (_) { /* without a name */ }
    return checked({ name, cols: p[0].split('_').map(c => [...c].map(x => D36.indexOf(x))) }, designs);
  }
  function checked(a, designs) {
    const s = tidy({ ...a, at: Date.now(), cabs: designs.map(d => ({ name: d.name, who: d.who, state: (({ name: n, who, ...o }) => o)(d) })) });
    if (!s || !s.cols.length || s.cabs.some(c => !read(c.state))) throw new Error('damaged'); return s;
  }
  return { read, bare, codeOf, facts, board, altered, withParams, byFix, fitAll, offers, lookAll, encode, decode };
}
Object.assign(Sets, { MOST, newId, copy, plain, goodCab, tidyCab, tidy, prune, sameCab, nth, cabAt, where, call, told, badOf });
if (node) module.exports = Sets; else root.Sets = Sets;
})(typeof self !== 'undefined' ? self : this);
