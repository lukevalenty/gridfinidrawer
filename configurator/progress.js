// How far each project is: for its card on the first screen, without opening it.
//   Progress.of(p)        p: a project (project.js) -> { state: 'none' | 'planned' | 'printing' | 'printed' | 'built', text, part (0 to 1), done, total, next: { n, at } | null }
//   Progress.plan(x)      printroom.js says what is left whenever a plan is worked out: { left: plates not printed yet, next: { n: plates, at: when they start (ms) } | null, printers: [ids] }
//   Progress.others(ids)  other projects with plates left for these printers: [{ id, name, left }]
// Where it comes from: WHAT IS PRINTED is ticked off by hand, plate by plate, and kept in printed.js; so is what is built. The page cannot ask a printer. How many plates there are in all is known only after a plan
// was worked out, which takes a while, so the last result is kept here in a few numbers (gfd-far-v1). When the design was changed since, that number is not used any more: then only what is printed is said.
// Kept in this browser only, never in a link or a file.
'use strict';
{
const G = window.gfd, STORE = 'gfd-far-v1', J = JSON.stringify, MOST = 80; const read = () => { try { const o = JSON.parse(localStorage.getItem(STORE)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (_) { return {}; } };
let far = read(); addEventListener('storage', e => { if (e.key === STORE) far = read(); });
const sign = p => PrintPlan.kit.hash(J([p.cols, p.own, p.items.map(i => [i.id, { ...i.state, chosen: undefined }])])), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, over = x => x.state === 'printed' || x.state === 'failed';
const recordOf = p => p.id === Project.now.id ? Printed.now : Printed.all.find(r => r.projects.includes(p.id)) || null;
// the things that are put together: every cabinet and every drawer
const things = p => p.cols.flat().reduce((n, id) => { try { return n + 1 + Drawers.list(Project.S.facts(p.items.find(i => i.id === id)).get).length; } catch (_) { return n; } }, 0);
const month = t => { const d = new Date(t), n = new Date(); return d.toLocaleDateString('en-US', { month: 'long', ...(d.getFullYear() === n.getFullYear() ? {} : { year: 'numeric' }) }); };
function of(p) {
  const r = recordOf(p), done = r ? r.plates.filter(over).length : 0, run = r ? r.plates.some(x => x.state === 'started') : false, f = far[p.id], same = !!f && f.sign === sign(p);
  const left = same ? Math.max(0, f.left - Math.max(0, done - f.done)) : null, total = same ? done + left : 0, B = r ? r.built.filter(b => typeof b.drawer === 'number') : [], built = B.length, all = built ? things(p) : 0;
  const o = { done, total, left, built, part: total ? done / total : 0, next: same && left ? f.next : null };
  if (built && built >= all) return { ...o, state: 'built', part: 1, text: `Built in ${month(Math.max(...B.map(b => b.at || 0)))}` };
  if (done && left === 0) return { ...o, state: 'printed', part: 1, text: built ? `All printed, ${built} of ${all} built` : 'All printed, ready to build' };
  if (done || run) return { ...o, state: 'printing', text: total ? `${done} of ${many(total, 'plate')} printed` : `${many(done, 'plate')} printed${f && !same ? ', changed since' : ''}` };
  return total ? { ...o, state: 'planned', text: `${many(total, 'plate')} to print` } : { ...o, state: 'none', text: 'Not planned yet' };
}
function plan({ left, next, printers }) {
  const p = Project.now, id = p.id, x = { sign: sign(p), left, done: Printed.now.plates.filter(over).length, next, printers, at: Date.now() }, was = far[id]; if (was && J({ ...was, at: 0 }) === J({ ...x, at: 0 })) return;
  far = read(); delete far[id]; far = Object.fromEntries([...Object.entries(far).slice(-MOST), [id, x]]); G.store(STORE, J(far));
}
const others = ids => Project.list().filter(x => x.p && far[x.id] && (far[x.id].printers || []).some(i => ids.includes(i)) && (r => r && r.plates.some(q => q.state !== 'planned'))(recordOf(x.p))).map(x => ({ id: x.id, name: x.name, left: of(x.p).left })).filter(x => x.left > 0);
window.Progress = { of, plan, others };
}
