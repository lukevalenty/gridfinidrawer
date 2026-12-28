// What makes several cabinets look like one piece: offers for arrange.js. Each has been tried out: it breaks nothing that fits, and every part still prints.
//   Looks.offers(set, facts, board, altered, sel) -> [{code, text, changes: [[cells, cab => cab], ...]}]
'use strict';
{
const cellsOf = s => s.cols.flatMap((c, col) => c.map((i, row) => ({ at: [col, row], i }))), mostOf = l => { const n = new Map(); for (const x of l) n.set(x, (n.get(x) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0][0]; };
const setParams = (c, params) => { const G = window.gfd, st = G.design.read(c.state); Object.assign(st.params, params); const { preset, name, ...o } = G.design.write(G.design.read(G.design.write(st))); return { ...c, state: o }; };
// every big part fits the bed it was designed for
function prints(f) {
  const s = Fit.sizes(f.get, f.get('grid_width'), f.get('grid_depth'), f.get('num_drawers'), f.get('bin_units')), bed = Fit.BEDS[f.st.bed];
  return ['panel', 'side', 'back', 'one'].every(k => !s[k] || Fit.fits(bed, s[k]));
}
// the drawers of a cabinet, higher by n steps of 7 mm in all: the lower ones first, all by the same as far as it goes
function higher(get, n) { const L = Drawers.list(get), b = L.map((d, k) => k).filter(k => L[k].type === 'bins'); if (!b.length) return null; for (let k = 0; k < n; k++) { const i = b[k % b.length]; if (L[i].u >= 20) return null; L[i] = Drawers.resize(L[i], L[i].u + 1); } return Drawers.save(L, get); }
// what brings a cabinet to height H: drawers higher by steps of 7 mm and, if needed, floors as thick as the thickest beside it (a lock needs 5 mm). null: nothing does
function reach(c, facts, H, thick) {
  const now = facts(c).get('grid_extra_thickness');
  for (const e of thick > now ? [now, thick] : [now]) {
    const base = e === now ? c : setParams(c, { grid_extra_thickness: e }), f = facts(base), n = (H - f.size.h) / 7, k = Math.round(n); if (Math.abs(n - k) > 0.03 || k < 0 || k > 12) continue;
    const p = k ? higher(f.get, k) : {}; if (p) return e === now ? p : { grid_extra_thickness: e, ...p };
  }
  return null;
}
const heights = f => JSON.stringify(Drawers.list(f.get).map(d => d.v));
const palette = f => JSON.stringify(['cabinet', 'drawer', 'label', 'handles'].flatMap(g => { try { return [Paint.groupFilament(f.st.paint, g, 'body', f.st.bed)]; } catch (_) { return []; } }).concat(JSON.stringify(f.st.paint.text || {}) + ((f.st.paint.body || {}).pull || '')));
const pulls = f => { const l = Drawers.list(f.get).filter(d => d.type === 'bins').map(d => d.wish); return l.length ? mostOf(l) : ''; };
const PULL = { original: 'the standard handle', flip_pull: 'the fold-out handle', none: 'no handle' };

function offers(set, facts, board, altered, sel) {
  const all = cellsOf(set), F = i => facts(set.cabs[i]), out = [], bad = b => b.issues.filter(i => i.level === 'bad').length, before = bad(board(set)); if (all.length < 2) return out;
  const offer = (code, text, changes, ask) => { if (!changes.length) return; let s; try { s = altered(set, changes); if (!s.cabs.every(c => { const f = facts(c); return f && prints(f); }) || bad(board(s)) > before) return; } catch (_) { return; } out.push({ code, text, changes, ask: !!ask }); };
  const name = i => set.cabs[i].name, lead = sel && set.cols[sel[0]] && set.cols[sel[0]][sel[1]] !== undefined ? set.cols[sel[0]][sel[1]] : null;
  // tops: row by row, as long as everything below is level
  const level = [], same = []; let words = [];
  for (let r = 0; ; r++) {
    const row = set.cols.map((c, col) => c[r] === undefined ? null : { at: [col, r], i: c[r], h: F(c[r]).size.h }).filter(Boolean); if (row.length < 2) break;
    const like = row.find(x => x.i === lead) || row.reduce((a, x) => x.h > a.h ? x : a);
    const H = Math.max(...row.map(x => x.h)); let ok = true;
    const thick = Math.max(...row.map(x => F(x.i).get('grid_extra_thickness'))), add = (x, p) => { level.push([[x.at], c => setParams(c, p)]); words.push(`${name(x.i)} ${Math.round(H - x.h)} mm`); };
    const low = row.filter(x => H - x.h > 0.2), P = low.map(x => reach(set.cabs[x.i], facts, H, thick)); if (P.every(Boolean)) low.forEach((x, k) => add(x, P[k]));
    else { ok = false; for (const x of row) if (heights(F(x.i)) !== heights(F(like.i))) same.push([x, like.i]); }
    if (!ok) break;
  }
  words = [...new Set(words)];
  if (level.length) offer('level', `Make the tops level: ${words.slice(0, 4).join(', ')}${words.length > 4 ? ' and others' : ''} higher`, level);
  // another number of drawers: only the same drawers bring the tops to one height. That changes what fits into them, so it is a choice of its own (ask)
  if (same.length) { const to = same[0][1], who = [...new Set(same.map(x => name(x[0].i)))]; offer('drawers', `Line up the drawers and tops: give ${who.slice(0, 3).join(', ')}${who.length > 3 ? ' and others' : ''} the drawer heights of ${name(to)}`, same.filter(x => x[1] === to).map(([x, from]) => [[x.at], c => { const get = facts(c).get, own = Drawers.list(get), L = Drawers.list(F(from).get).map((d, k) => { const o = own[Math.min(k, own.length - 1)]; return { ...d, text: own[k] ? own[k].text : '', ...(d.type === 'bins' && o.type === 'bins' ? { slides: o.slides, pull: o.pull, wish: o.wish, bottom: o.bottom, layout: o.layout } : {}) }; }); return setParams(c, Drawers.save(L, get)); }]), true); }
  // colors
  const P = all.map(x => palette(F(x.i)));
  if (new Set(P).size > 1) { const src = lead ?? all[P.indexOf(mostOf(P))].i, want = palette(F(src)), p0 = F(src).st.paint; offer('colors', `Give all of them the colors of ${name(src)}`, [[all.filter((x, k) => P[k] !== want).map(x => x.at), c => { const G = window.gfd, st = G.design.read(c.state); st.paint = JSON.parse(JSON.stringify({ ...p0, piece: {} })); const { preset, name: n, ...o } = G.design.write(st); return { ...c, state: o }; }]].filter(x => x[0].length)); }
  // handles
  const H = all.map(x => pulls(F(x.i))), have = H.filter(Boolean);
  if (new Set(have).size > 1) { const want = lead !== null && pulls(F(lead)) || mostOf(have); offer('handles', `Give all drawers ${PULL[want] || 'the same handle'}`, all.filter((x, k) => H[k] && H[k] !== want).map(x => [[x.at], c => { const get = facts(c).get, L = Drawers.list(get).map(d => d.type === 'bins' ? { ...d, pull: want, wish: want } : d); return setParams(c, Drawers.save(L, get)); }])); }
  // edges
  const E = all.map(x => !!F(x.i).get('safe_edges'));
  if (new Set(E).size > 1) { const want = lead !== null ? !!F(lead).get('safe_edges') : mostOf(E); offer('edges', want ? 'Round the edges of all of them' : 'Give all of them straight edges', [[all.filter((x, k) => E[k] !== want).map(x => x.at), c => setParams(c, { safe_edges: want })]]); }
  // the notch in the front edge is only for the grip of a lock right below: closed everywhere else
  const open = all.filter(({ i, at: [c, r] }) => { const g = F(i).get, low = r ? F(set.cols[c][r - 1]).get : null; return g('bottom_edge_closed') === false && g('grid_width') >= 4 && (g('drawer_lock') === 'blade' || g('stack_any')) && !(low && low('drawer_lock') === 'blade'); });
  if (open.length) offer('edge', 'Close the notches in the front edges that no lock needs', [[open.map(x => x.at), c => setParams(c, { bottom_edge_closed: true })]]);
  return out;
}
window.Looks = { offers };
}
