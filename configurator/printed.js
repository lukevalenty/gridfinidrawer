// What is printed: ONE lasting record for each project, plate by plate and part by part. Every way of printing reads and writes it (printplan.js, stepplan.js), so what was printed one way counts in
// the other, for one cabinet and for all of them. It is kept in this browser only and is never part of a design or a link.
//   Printed.now             the record: { id, projects, at, plates: [plate, ...] }. To read, not to change
//   plate = { id, key, step, title, printer, state, due, minutes, started, ended, parts: [part, ...] }
//     state: 'planned' | 'started' | 'printed' | 'failed' (some of it or all of it: part.failed). started, ended: when (ms). key: its key in the plan it came from; due, minutes: what that plan said
//   part = { id, part, name, qty, failed, colors: [codes, the main one first], form, cab, drawer }
//     said: the words that stand on it (cabinet 2, drawer 3), if it was printed with any
//     cab: which cabinet it is for, "<id of the cabinet in the project>#1" ("#2": the second of several alike). drawer: which one there, 0 = the lowest, -1: the cabinet itself. When drawers are added,
//     moved or taken out, these numbers follow. So a part stays with ITS drawer. form describes the shape (PrintPlan.kit.form)
//   Printed.put(plates)     adds plates, or replaces those whose id is there. Returns the ids
//   Printed.plan(plates)    these are planned now, and what was planned before is not
//   Printed.start(id, at)   .done(id, at): all of it is good   .fail(id, parts, at): all of it, or only [{ id, qty }], went wrong   .take(ids): out of the record   .clear(): nothing is printed; returns what was there
//   Printed.check(needs, o) needs: every part of the design as it is NOW, [{ id, part, qty, colors, form, cab, at: { drawer: how many } }] (StepPlan.needs() and PrintPlan.kit.needs() give them)
//       -> { needs: [{ ...need, printed, printing, failed, changed, recolored, left }], rows: the same for each single place, spare: [parts nothing needs any more], plates: [{ ...plate, changed: [its parts in spare] }] }
//       left: still to print. printing: on a printer now. changed: printed for this place, but the design is another one since. recolored: counts, but it was printed in another color
//       o: { without: ids of plates that do not count }
//   Printed.share(parts, rows)   [{ id, qty }] of a plate as parts of the record: each gets the place that still needs it
//   Printed.build(cab, ks, on)   these are put together (on: false: not any more). cab: id of the cabinet; ks: its drawers, -1: the cabinet itself. Ticked off by hand in the instructions
//   Printed.isBuilt(cab, k)      is it?      record.built: [{ cab, drawer, at }]; the numbers of the drawers follow as with the parts
//   Printed.on(f)           f() after every change, also one made in another tab
// WHICH PART GOES WHERE: a part belongs to the drawer it was printed for. Only what its own drawer cannot use any more may serve another one, and only with the same shape in the same colors.
// It belongs to the PROJECT (project.js: its id stays when cabinets are added, changed or taken out). A saved design or a link that is opened again has a new id: then the record is known by the design (sign).
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, STORE = 'gfd-printed-v1', MOST = 60;
const J1 = JSON.stringify, copy = o => JSON.parse(J1(o)), newId = () => Date.now().toString(36) + Math.floor(Math.random() * 1e9).toString(36);

// ---------------------------------------------------------------- without the page: what counts as printed
const LOOSE = /^(labels|handles)/, family = p => /^labels/.test(p) ? 'labels' : p, goodOf = p => Math.max(0, p.qty - (p.failed || 0));      // LOOSE: one print for all drawers in a whole plan, one for each drawer in steps. covers: [[drawer, what is on it]]
const colorsAlike = (a, b) => { if (a.id === b.id) return true; const x = a.colors, y = b.colors; if (!x || !y || !x.length || !y.length) return false; return x.length === 1 || y.length === 1 ? x[0] === y[0] : x.join() === y.join(); };
function check(plates, needs, alike, o = {}) {
  const out = new Set(o.without || []), shape = (a, b) => a.id === b.id || a.part === b.part && !!a.form && !!b.form && a.form.length > 0 && alike(a.form, b.form);
  const all = plates.filter(x => !out.has(x.id) && x.state !== 'planned').flatMap(x => x.parts.map(p => ({ x, p, on: x.state === 'started', left: x.state === 'started' ? p.qty : goodOf(p), bad: x.state === 'started' ? 0 : p.failed || 0 })));
  const rows = needs.flatMap(n => Object.entries(n.at || { [-1]: n.qty }).map(([k, qty]) => ({ need: n, id: n.id, part: n.part, name: n.name, colors: n.colors, cab: n.cab || '', drawer: +k, qty, left: qty, printed: 0, printing: 0, failed: 0, changed: 0, recolored: 0 })));
  const here = (p, r) => !!r.cab && p.cab === r.cab && p.drawer === r.drawer, ways = [(p, r, n) => here(p, r) && colorsAlike(p, n), here, (p, r, n) => !!r.cab && p.cab === r.cab && colorsAlike(p, n), (p, r, n) => colorsAlike(p, n)];
  for (const on of [false, true]) {
    const have = all.filter(h => h.on === on), name = on ? 'printing' : 'printed';
    ways.forEach((way, i) => { for (const r of rows) for (const h of have) { if (!r.left) break; if (!h.left || !way(h.p, r, r.need) || !shape(h.p, r.need)) continue; const q = Math.min(h.left, r.left); h.left -= q; r.left -= q; r[name] += q; if (i === 1) r.recolored += q; } });
    // labels and fold-out handles: is there one for every drawer that this part is for, whichever print it came from?
    for (const r of rows) if (r.left && (r.need.covers || []).length) {
      const l = r.need.covers.map(([k, t]) => all.find(h => h.on <= on && (h.p.covers || []).some(([j, u]) => j === k && u === t) && h.p.cab === r.cab && family(h.p.part) === family(r.part) && (h.on || goodOf(h.p) > 0)));
      if (l.every(Boolean)) { r[name] += r.left; r.left = 0; for (const h of l) h.used = true; }
    }
  }
  const spare = all.filter(h => !h.on && h.left && !h.used);
  for (const r of rows) {
    let want = r.left; for (const h of spare) { const free = h.left - (h.told || 0); if (!want) break; if (free > 0 && here(h.p, r) && family(h.p.part) === family(r.part)) { const q = Math.min(free, want); h.told = (h.told || 0) + q; r.changed += q; want -= q; } }
    want = r.left; for (const h of all) if (h.bad && want && shape(h.p, r.need) && (here(h.p, r) || !h.p.cab)) { const q = Math.min(h.bad, want); h.bad -= q; r.failed += q; want -= q; }
  }
  const sum = (n, k) => rows.reduce((a, r) => r.need === n ? a + r[k] : a, 0), part = h => ({ ...h.p, qty: h.left, failed: undefined });
  return { needs: needs.map(n => ({ ...n, ...Object.fromEntries(['printed', 'printing', 'failed', 'changed', 'recolored', 'left'].map(k => [k, sum(n, k)])) })), rows, spare: spare.map(h => ({ ...part(h), plate: h.x.id })), plates: plates.map(x => ({ ...x, changed: spare.filter(h => h.x === x).map(part) })) };
}
// parts: [{ id, qty }] of a plate. rows: from check(); what is given away here is taken from their left
function share(parts, rows) {
  const out = [], of = (n, q, r) => ({ id: n.id, part: n.part, name: n.name, qty: q, ...(n.colors ? { colors: n.colors } : {}), ...(n.form ? { form: n.form } : {}), ...(n.covers ? { covers: n.covers } : {}), cab: r ? r.cab : n.cab || '', drawer: r ? r.drawer : -1 });
  for (const p of parts) { let q = p.qty, n = null; for (const r of rows) if (r.id === p.id) { n = n || r; const m = Math.min(q, r.left); if (m) { r.left -= m; q -= m; out.push(of(r.need, m, r)); } if (!q) break; } if (q) out.push(n ? of(n.need, q) : { part: kindOf(p.id), name: '', cab: '', drawer: -1, ...p, qty: q }); }
  return out;
}
// what was printed for another cabinet, as printed for this one
function adopt(plates, rows, alike) {
  const cab = (rows.find(r => r.cab) || { cab: '' }).cab.replace(/#\d+$/, '');
  return plates.filter(x => x.state === 'printed' || x.state === 'failed').map(x => ({ ...copy(x), id: '', state: 'printed', step: x.step.replace(/^.*#(\d+\/)/, `${cab}#$1`), parts: x.parts.flatMap(p => {
    let q = goodOf(p); const out = [], { failed, ...o } = p; for (const own of [true, false]) for (const r of rows) if (q && r.left && (r.drawer === p.drawer) === own && colorsAlike(p, r.need) && (p.id === r.id || p.part === r.part && p.form && r.need.form && alike(p.form, r.need.form))) { const m = Math.min(q, r.left); r.left -= m; q -= m; out.push({ ...o, qty: m, cab: r.cab, drawer: r.drawer, ...(r.need.covers ? { covers: r.need.covers } : {}) }); }
    return q ? [...out, { ...o, qty: q, cab: '', drawer: -1 }] : out; }) })).filter(x => x.parts.length);
}
// where did each drawer go? a, b: what the drawers of a cabinet were like and are like, from below: [[everything about it, its words], ...]. Returns for each of a its number in b, or -1
function moved(a, b) {
  const to = a.map(() => -1), free = b.map(() => true), take = (i, j) => { to[i] = j; free[j] = false; }, near = (i, f) => { let n = -1; b.forEach((x, j) => { if (free[j] && f(x, j) && (n < 0 || Math.abs(j - i) < Math.abs(n - i))) n = j; }); return n; };
  // (the same from below and from above first: then only what lies between them changed)
  let lo = 0; while (lo < a.length && lo < b.length && a[lo][0] === b[lo][0]) take(lo, lo++); let i = a.length - 1, j = b.length - 1; while (i >= lo && j >= lo && a[i][0] === b[j][0]) take(i--, j--);
  a.forEach((x, i) => { if (to[i] < 0) { const n = near(i, y => y[0] === x[0]); if (n >= 0) take(i, n); } }); a.forEach((x, i) => { if (to[i] < 0 && x[1]) { const n = near(i, y => y[1] === x[1]); if (n >= 0) take(i, n); } });
  // (one was changed and none came or went: it is still the same drawer)
  const left = a.map((_, i) => i).filter(i => to[i] < 0), open = b.map((_, i) => i).filter(i => free[i]); if (left.length && open.length) (left.length === open.length ? left : left.slice(0, open.length)).forEach((i, n) => take(i, open[n])); return to;
}
// ---- from storage, whatever is in it
const text = (t, n) => typeof t === 'string' ? t.slice(0, n) : '', list = l => Array.isArray(l) ? l : [], num = v => Number.isInteger(v) && v > 0 ? Math.min(v, 9999) : 0, time = v => Number.isFinite(v) && v > 0 ? { v } : null;
const kindOf = id => id.replace(/-[^-]*$/, '').replace(/(_\d+)+$/, '');
const tidyPart = p => p && typeof p.id === 'string' && num(p.qty) ? { id: p.id.slice(0, 200), part: text(p.part, 80) || kindOf(p.id), name: text(p.name, 200), qty: num(p.qty), ...(num(p.failed) ? { failed: Math.min(num(p.failed), num(p.qty)) } : {}), ...(Array.isArray(p.colors) ? { colors: p.colors.map(String).slice(0, 9) } : {}),
  ...(Array.isArray(p.form) && p.form.every(Number.isFinite) ? { form: p.form.map(v => +v.toPrecision(7)) } : {}), ...(Array.isArray(p.covers) ? { covers: p.covers.filter(c => Array.isArray(c) && Number.isInteger(c[0])).map(c => [c[0], String(c[1])]) } : {}), ...(p.said ? { said: text(p.said, 60) } : {}), cab: text(p.cab, 80), drawer: Number.isInteger(p.drawer) || /^gone/.test(p.drawer) ? p.drawer : -1 } : null;
const tidyPlate = x => { const parts = list(x && x.parts).map(tidyPart).filter(Boolean); if (!parts.length) return null; const o = { id: text(x.id, 60) || newId(), key: text(x.key, 400), step: text(x.step, 120), title: text(x.title, 200), printer: text(x.printer, 60), state: ['planned', 'started', 'failed'].includes(x.state) ? x.state : 'printed', parts };
  if (o.state === 'planned' || o.state === 'started') for (const p of parts) delete p.failed; else o.state = parts.some(p => p.failed) ? 'failed' : 'printed'; for (const k of ['due', 'minutes', 'started', 'ended']) if (time(x[k])) o[k] = x[k]; return o; };
const tidy = r => r && typeof r === 'object' && typeof r.id === 'string' ? { ...r, projects: list(r.projects).filter(x => typeof x === 'string'), sign: text(r.sign, 60), at: Number(r.at) || 0, order: list(r.order), skip: list(r.skip), built: list(r.built).filter(b => b && typeof b.cab === 'string' && (Number.isInteger(b.drawer) || /^gone/.test(b.drawer))).map(b => ({ cab: b.cab.slice(0, 80), drawer: b.drawer, at: Number(b.at) || 0 })), plates: list(r.plates).map(tidyPlate).filter(Boolean), cabs: r.cabs && typeof r.cabs === 'object' ? r.cabs : {}, gone: list(r.gone) } : null;
const placeOf = step => { const m = /^(.*#\d+)\/(.*)$/.exec(step || ''), k = m && /^[bd](\d+)/.exec(m[2]); return m ? { cab: m[1], drawer: k ? +k[1] : -1 } : { cab: '', drawer: -1 }; };
// the record of before there was one for all (gfd-steps-v1: { jobs: [{ id, sign, state, order, skip, done: [{ key, title, at, parts: [{ id, part, name, form, body, qty, key }] }] }] })
const fromSteps = j => tidy({ id: j.id, projects: String(j.id).startsWith('set:') ? [j.id.slice(4)] : [], sign: j.sign, at: j.at, state: j.state, ok: j.ok, no: j.no, order: j.order, skip: j.skip, old: true,
  plates: list(j.done).map(d => ({ step: d.key, title: d.title, ended: d.at, parts: list(d.parts).map(({ key, body, ...p }) => ({ ...p, ...(body ? { colors: [body] } : {}), ...placeOf(key || d.key) })) })) });
const core = { check, share, adopt, moved, tidy, fromSteps, kindOf, goodOf, placeOf };
if (node) { module.exports = core; return; }

// ---------------------------------------------------------------- in the page
const G = root.gfd, heard = []; let jobs = [], cur = null, curId = '', saved = true;
const recall = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
const read = () => { const o = recall(STORE); return o && o.v === 1 ? list(o.jobs).map(tidy).filter(Boolean) : null; };
jobs = read() || list((recall('gfd-steps-v1') || {}).jobs).filter(j => j && typeof j.id === 'string' && Array.isArray(j.done)).map(fromSteps).filter(Boolean);
const some = r => r.plates.length > 0 || r.built.length > 0 || r.order.length > 0 || r.skip.length > 0, fresh = id => ({ id: newId(), projects: [id], sign: '', at: 0, order: [], skip: [], built: [], plates: [], cabs: {}, gone: [] });
// (another tab may have written meanwhile: only this record is replaced)
function keep() {
  cur.at = Date.now(); if (curId && !cur.projects.includes(curId)) cur.projects = [...cur.projects, curId].slice(-40);
  jobs = [cur, ...(read() || jobs).filter(r => r.id !== cur.id)];
  while (jobs.length > MOST) { const o = jobs.filter(r => r !== cur).sort((a, b) => !!a.plates.length - !!b.plates.length || a.at - b.at)[0]; jobs = jobs.filter(r => r !== o); }
  const s = J1({ v: 1, jobs }); saved = G.store(STORE, s);
  // (full: a plan that is kept can be worked out again, what is printed cannot)
  if (!saved) for (const k of Object.keys(localStorage).filter(k => k.startsWith('gfd-set-'))) { try { localStorage.removeItem(k); } catch (_) { break; } if ((saved = G.store(STORE, s))) break; }
}
const tell = () => { for (const f of heard) try { f(); } catch (e) { root.console.error(e); } };
addEventListener('storage', e => { if (e.key !== STORE) return; jobs = read() || []; const id = cur && cur.id; cur = jobs.find(r => r.id === id) || null; tell(); });

// ---- which record belongs to what is on the screen?
const signs = new Map(), hash = t => root.PrintPlan.kit.hash(t), itemsNow = () => root.Project.now.items, wholeSign = l => l.length === 1 ? l[0] : hash([...l].sort().join());
// a cabinet: its sign, and what each of its drawers is like
function lookAt(i) {
  const k = J1(i.state); if (signs.has(k)) return signs.get(k); const f = root.Project.S.facts(i), o = { sign: '', drawers: [] };
  if (f) { o.sign = hash(J1([G.params.filter(p => Labels.of(p).group !== 'view').map(p => f.get(p.name)), f.st.paint, f.st.join])); if (!root.Project.isOwn(i.state)) o.drawers = Drawers.list(f.get).map((d, k) => [J1([d.text, d.v, d.slides, d.bottom, d.layout, d.things, d.pull, Paint.filament(f.st.paint || {}, Paint.front(k), 'body', f.st.bed), ...['handles', 'pull'].flatMap(h => { const q = ((f.st.paint || {}).piece || {})[Paint.each(h, k)]; return q && q.body ? [q.body] : []; })]), d.text].map((t, n) => n ? t : hash(t))); }
  signs.set(k, o); if (signs.size > 200) signs.delete(signs.keys().next().value); return o;
}
function record() {
  const P = root.Project && root.Project.now, job = root.PrintPlan.job, id = String(job && (!P || job.id !== P.id) ? job.id === undefined ? job.name : job.id : P ? P.id : ''), mine = !!P && id === P.id;
  if (cur && curId === id && cur.projects.includes(id) && (jobs.includes(cur) || !some(cur))) { if (mine && some(cur)) follow(); return cur; }
  curId = id; let r = jobs.find(r => r.projects.includes(id)), at = null;
  if (!r && mine) {
    const S = itemsNow().map(i => lookAt(i).sign), s = wholeSign(S); r = jobs.find(r => r.sign && r.sign === s && some(r));
    // (one cabinet with a record of its own from before, and others were added since)
    if (!r && S.length > 1) { r = jobs.find(r => !r.projects.length && r.sign && some(r) && S.includes(r.sign)); if (r) at = itemsNow()[S.indexOf(r.sign)].id; }
    // (the same design in a project of its own: its cabinets have other ids there)
    if (r && !r.old) { const was = Object.keys(r.cabs).map(k => [k, r.cabs[k].sign]), free = itemsNow().map((i, n) => [i.id, S[n]]); for (const [k, s] of was) { const n = free.findIndex(f => f[1] === s); if (n >= 0) { const [to] = free.splice(n, 1)[0]; rename(r, k, to); } } }
  }
  if (!r) return cur = fresh(id);
  cur = r; if (r.old && mine) { rekey(r, at); delete r.old; keep(); } else if (!r.projects.includes(id)) keep(); if (mine) follow(); return cur;
}
const eachStep = (r, f) => { r.order = r.order.map(f); r.skip = r.skip.map(f); for (const x of r.plates) x.step = f(x.step); };
function rename(r, a, b) { if (a === b) return; const f = k => k && k.startsWith(a + '#') ? b + k.slice(a.length) : k; eachStep(r, f); for (const x of r.plates) for (const p of x.parts) p.cab = f(p.cab); if (r.cabs[a]) { r.cabs[b] = r.cabs[a]; delete r.cabs[a]; } for (const g of [...r.gone, ...r.built]) if (g.cab === a) g.cab = b; }
// The design changed. The numbers of its drawers follow, and a copy of it that is opened later is known by how it is then
function follow() {
  const L = itemsNow().map(i => ({ id: i.id, ...lookAt(i) })), s = wholeSign(L.map(c => c.sign)); if (s === cur.sign && L.every(c => cur.cabs[c.id])) return;
  const T = root.Where, now1 = () => new Map(cur.plates.flatMap((x, i) => x.state === 'planned' ? [] : x.parts.map((p, j) => [`${i} ${j}`, [p.said, typeof p.drawer === 'number' && p.drawer >= 0 ? T.text(T.at(p.cab, p.drawer)) : '']])));
  for (const { id, sign, drawers } of L) {
    const was = cur.cabs[id]; cur.cabs[id] = { sign, drawers }; if (!was || J1(was.drawers) === J1(drawers)) continue;
    const to = moved(was.drawers, drawers), mine = c => c.replace(/#\d+$/, '') === id, back = new Map(), name = new Map(), used = new Set(to);
    to.forEach((n, k) => { if (n >= 0) return; const t = `gone${newId()}`; name.set(k, t); cur.gone.push({ cab: id, t, d: was.drawers[k] }); });
    drawers.forEach((d, n) => { if (used.has(n)) return; const i = cur.gone.findIndex(g => g.cab === id && g.d[0] === d[0]); if (i >= 0) back.set(cur.gone.splice(i, 1)[0].t, n); }); cur.gone = cur.gone.slice(-60);
    const now = k => typeof k === 'string' ? back.has(k) ? back.get(k) : k : k < 0 ? k : to[k] === undefined ? k : to[k] >= 0 ? to[k] : name.get(k);
    for (const x of cur.plates) for (const p of x.parts) if (mine(p.cab)) { p.drawer = now(p.drawer); if (p.covers) p.covers = p.covers.map(([k, t]) => [now(k), t]).filter(c => typeof c[0] === 'number'); }
    for (const b of cur.built) if (b.cab === id) b.drawer = now(b.drawer);
    eachStep(cur, key => { const m = /^(.*)#(\d+)\/([bd])(\d+|gone[a-z0-9]+)(.*)$/.exec(key || ''); return m && m[1] === id ? `${id}#${m[2]}/${m[3]}${now(/^\d/.test(m[4]) ? +m[4] : m[4])}${m[5]}` : key; });
  }
  // (what is printed keeps the number that is on it, but its drawer may have another one now: that is said once, after what the change itself has to say)
  const and = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, shift = new Map(); for (const [said, now] of now1().values()) if (said && now && said !== now && told.get(said) !== now) shift.set(said, now); told = new Map([...now1().values()].filter(x => x[0] && x[1] && x[0] !== x[1]));
  if (shift.size && root.UI && UI.more) { const l = [...shift].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })), t = l.length > 3 ? `Printed parts marked ${l.map(x => x[0]).slice(0, 2).join(', ')} and others have another number now. They still fit: the map shows where they go.` : `Printed parts marked ${and(l.map(x => x[0]))} now belong to drawer${l.length > 1 ? 's' : ''} ${and(l.map(x => x[1]))}.`; setTimeout(() => UI.more(t), 0); }
  cur.sign = s; keep();
}
let told = new Map();
{ const c = G.on.changed; G.on.changed = () => { c(); if (root.Project && root.Project.now && root.PrintPlan) record(); }; }
// steps were named after "c" for the only cabinet, or after the first of several that are alike and a number
function rekey(r, at) {
  const ids = new Map(((root.Project.job() || {}).items || []).map(i => [i.id, i.cabs])), one = at || root.Project.cabs()[0], cab = c => { const m = /^(.*)#(\d+)$/.exec(c || ''); if (!m) return c; if (m[1] === 'c') return `${one}#${m[2]}`; const l = ids.get(m[1]); return l && l[m[2] - 1] ? `${l[m[2] - 1]}#1` : c; };
  eachStep(r, k => { const m = /^(.*#\d+)\/(.*)$/.exec(k || ''); return m ? `${cab(m[1])}/${m[2]}` : k; }); for (const x of r.plates) for (const p of x.parts) p.cab = cab(p.cab);
}

const change = f => { const r = record(), v = f(r); if (root.Project.now.id === curId) follow(); keep(); tell(); return v; }, one = id => record().plates.find(x => x.id === id), all1 = (x, bad) => { for (const e of x.parts) if (bad) e.failed = e.qty; else delete e.failed; };
// (said: the words that were on it when it was printed (where.js). Its drawer can get another number later, what stands on the part cannot)
const put = (r, l) => l.map(x => { const y = tidyPlate(copy(x)); if (!y) return null; if (y.state !== 'planned') for (const p of y.parts) if (p.said === undefined && typeof p.drawer === 'number') { const t = root.Where.text(root.Where.at(p.cab, p.drawer)); if (t) p.said = t; } const i = r.plates.findIndex(q => q.id === y.id); if (i < 0) r.plates.push(y); else r.plates[i] = y; return y.id; });
const set = (id, f) => { if (!one(id)) return false; change(() => f(one(id))); return true; };
root.Printed = {
  get now() { return record(); }, get saved() { return saved; }, get all() { return jobs; }, keep, kindOf, goodOf, share, on: f => heard.push(f), core, check: (needs, o) => check(record().plates, needs, root.PrintPlan.kit.alike, o),
  put: l => change(r => put(r, [l].flat())), plan: l => change(r => { r.plates = r.plates.filter(x => x.state !== 'planned'); return put(r, [l].flat().map(x => ({ ...x, state: 'planned' }))); }),
  start: (id, at = Date.now()) => set(id, x => { x.state = 'started'; x.started = at; delete x.ended; all1(x); }), done: (id, at = Date.now()) => set(id, x => { x.state = 'printed'; x.ended = at; all1(x); }),
  fail: (id, parts, at = Date.now()) => set(id, x => { x.ended = at; all1(x, !parts); if (parts) for (const { id: p, qty } of parts) { let n = qty; for (const e of x.parts) if (e.id === p && n > 0) { const q = Math.min(n, e.qty - (e.failed || 0)); n -= q; if (q) e.failed = (e.failed || 0) + q; } } x.state = x.parts.some(e => e.failed) ? 'failed' : 'printed'; }),
  build: (cab, ks, yes = true) => change(r => { const l = [ks].flat(); r.built = r.built.filter(b => !(b.cab === cab && l.includes(b.drawer))); if (yes) r.built.push(...l.map(drawer => ({ cab, drawer, at: Date.now() }))); }),
  isBuilt: (cab, k = -1) => record().built.some(b => b.cab === cab && b.drawer === k),
  take: ids => { const s = new Set([ids].flat()); change(r => { r.plates = r.plates.filter(x => !s.has(x.id)); }); }, clear: () => change(r => { const l = r.plates; r.plates = []; return l; }),
  // the same settings again, but another cabinet of plastic: it starts with nothing, and the first one keeps its record
  another() { const r = record(), id = curId; r.projects = r.projects.filter(x => x !== id); r.sign = ''; curId = ''; keep(); curId = id; cur = fresh(id); follow(); keep(); tell(); },
};
})(typeof self !== 'undefined' ? self : this);
