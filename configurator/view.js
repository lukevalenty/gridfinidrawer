// The print plan one can work in, and the same plan in words. PlanView.mount(element, options), PlanView.text(result, input).
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports;
const Fil = () => node ? require('../page/filaments.js') : root.Filaments;

const unitOf = k => (node ? require('./printers.js') : root.Printers).unit(k, 'AMS');
const Facts = () => node ? require('../facts/facts.js') : root.PrinterFacts;
// may this filament go in this place of this printer? (some places take only certain types, and some TPU only goes on the outside holder)
function goesIn(p, x, code) {
  const F = Facts(), t = fil(code).type; if (!F || !t) return true;
  const only = ((F.PLACES[p.bed] || {}).only || {})[x.no], f = F.feed(p.bed, t);
  return (f === 'outside' ? outside(p, x) : !x.outside) && !(only && !only.includes(t)) && !(Array.isArray(f) && !f.includes(x.no));
}
// a printer without an AMS has one place: its outside holder
const outside = (p, x) => !!x.outside || p.places.filter(q => !q.outside).length < 2;
const spot = (p, no, into) => { if (p.hand) return into ? 'next to the printer' : `spool ${no}`; const x = p.places.find(q => q.no === no); return (x ? outside(p, x) : no > p.places.length) ? into ? 'on the outside holder' : 'the outside holder' : into ? `in place ${no}` : `place ${no}`; };
const onlyFor = (bed, place) => { const F = Facts(), o = F && ((F.PLACES[bed] || {}).only || {})[place]; return o ? list(o.map(id => Fil().type(id).name)) : ''; };

// ---- the planner: every call to it is here
const engine = (P = root.Planner) => {
  const made = (input, c) => c && c.parts ? c : P.apply(input, c);        // a change, or the input it makes
  const copy = o => JSON.parse(JSON.stringify(o));
  return {
    quick: (input, from) => P.quick(input, from),
    search: (input, from) => P.search(input, { from }),
    suggest: (input, res) => P.suggest(input, res),
    effects: (input, res, at) => P.effects(input, res, at),
    compare: (a, b) => P.compare(a, b),
    apply: made,
    add: (input, printer, place, code) => made(input, P.change.add(input, printer, place, code)),
    move: (input, from, to, place, code) => made(input, P.change.move(input, from, to, place, code)),
    remove: (input, printer, code) => made(input, P.change.remove(input, printer, code)),
    release: (input, printer, code) => made(input, P.change.release(input, printer, code)),
    // keep a spool where the planner put it, or in another place of the same printer: no more spools owned
    keep: (input, printer, place, code) => made(input, P.change.keep(input, printer, place, code)),
    use(input, printer, on) { const n = copy(input); n.printers.find(p => p.id === printer).off = !on; return n; },
    // what the planner does by itself: nothing set by hand, no spools added, the look from before
    auto(input, base) { const n = copy(input); n.fixed = []; n.without = []; n.added = {}; n.look = copy(base.look || {}); return n; },
  };
};

// ---- words
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/(about )?(\d) (am|pm|h|min|g)\b/g, (m, a, n, u) => `${a ? 'about\u00a0' : ''}${n}\u00a0${u}`).replace(/about (?=\d)/g, 'about\u00a0');
const r5 = m => Math.round(m / 5) * 5;
const span = m => { m = r5(Math.max(0, m)); if (m >= 1440) { const h = Math.round(m / 60); return `${many(Math.floor(h / 24), 'day')}${h % 24 ? ` ${h % 24} h` : ''}`; } const h = Math.floor(m / 60), k = m % 60; return h ? `${h} h${k ? ` ${k} min` : ''}` : `${k} min`; };
const day = d => d <= 0 ? '' : d === 1 ? 'tomorrow' : `day ${d + 1}`;
const clock = m => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), k = String(m % 60).padStart(2, '0'); return `${h % 12 || 12}:${k} ${h < 12 ? 'am' : 'pm'}`; };
// minutes after the start -> 'about 2:10 pm', 'tomorrow, about 8:00 am'
const when = (start, t) => { const m = r5(start + t), d = Math.floor(m / 1440); return `${d > 0 ? day(d) + ', ' : ''}about ${clock(m)}`; };
const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
const cap = s => s[0].toUpperCase() + s.slice(1);
const fil = code => Fil().get(code) || { code, label: code, name: code, typeName: '', hex: '#888888' };
const number = code => { const f = fil(code); return f.brand === undefined ? f.code : f.sku || ''; };      // the maker's own number
const label = code => fil(code).label;
const grams = g => `about ${g < 95 ? Math.max(5, Math.round(g / 5) * 5) : (Math.round(g / 10) * 10).toLocaleString('en-US')} g`;
const partsText = ps => ps.map(p => `${p.name} ×${p.qty}`).join(', ');
// an arrangement (sets): the names of the cabinets, each with which of its copies if there are several: "Tools (1 and 2 of 4) and Paint"
function setNames(input, nos) {
  const by = new Map(); for (const n of nos) { const s = input.sets[n - 1]; if (!s) continue; (by.get(s.item) || by.set(s.item, []).get(s.item)).push(s); }
  return list([...by.values()].map(l => l[0].of > 1 && l.length < l[0].of ? `${l[0].name} (${list(runs(l.map(s => s.copy)))} of ${l[0].of})` : l[0].name));
}
// 1 2 3 5 -> 1 to 3, 5
function runs(l) { const out = []; for (const n of l.slice().sort((a, b) => a - b)) { const o = out[out.length - 1]; if (o && o[1] === n - 1) o[1] = n; else out.push([n, n]); } return out.map(([a, b]) => a === b ? `${a}` : b === a + 1 ? `${a}, ${b}` : `${a} to ${b}`); }
const kilos = g => g < 1000 ? `${Math.max(5, Math.round(g / 5) * 5)} g` : `${(g / 1000).toFixed(g < 9950 ? 1 : 0)} kg`;
const cabs = (plate, n, input) => input && input.sets ? `For ${setNames(input, plate.cabinets || [])}.` : n > 1 && plate.cabinets && plate.cabinets.length ? `For cabinet${plate.cabinets.length > 1 ? 's' : ''} ${list(plate.cabinets)}.` : '';
const working = res => res.printers.filter(p => !p.off && p.plates.length);
const nameOf = (res, id) => (res.printers.find(p => p.id === id) || { name: id }).name;
const newSpools = (a, b) => Object.entries(b || {}).reduce((n, [c, k]) => n + Math.max(0, k - ((a || {})[c] || 0)), 0);
function runsOut(printer, plate) {
  const o = plate.runsOut, l = label(o.code), at = o.next || o.place, spare = (plate.before || []).some(s => s.spare && s.code === o.code);
  return `${l} runs out during this plate. ` + (o.auto && o.next ? `Load a new spool ${spot(printer, o.next, true)} before you start; the printer goes on with it by itself.` :
    `${spare ? '' : 'Have a new spool ready: '}${spare ? 'The' : 'the'} printer stops and waits until the new spool is ${spot(printer, at, true)}.`);
}
// Why a printer stands still before its plate i: null, or a sentence. Under 25 minutes nobody needs to know.
const WAIT = 25;
function waits(res, input, printer, i) {
  const x = printer.plates[i], from = i ? printer.plates[i - 1].end : 0, until = when(res.start, x.start); if (x.start - from < WAIT) return null;
  const freed = []; let last = from;
  for (const s of x.before || []) {
    if (s.kind === 'remove') continue;
    for (const q of res.printers) if (q.id !== printer.id) for (const y of q.plates) if (y.end <= x.start + 1 && y.end > from + 10 && y.fils.some(f => f.code === s.code) && (s.kind === 'move' ? s.from === q.id : q.plates.some(z => (z.before || []).some(b => b.to === printer.id && b.code === s.code)))) { freed.push(s.code); last = Math.max(last, y.end); }
  }
  const a = input && input.awake, morning = a && Math.abs((res.start + x.start) % 1440 - a.from) <= 20 && x.start - last > 30;
  if (morning) return { from, until: x.start, night: true, text: `Waits until ${until}, when somebody can change the plate.` };
  const names = [...new Set(freed)].map(label);
  return { from, until: x.start, codes: freed, text: names.length ? `Waits for the ${list(names)} spool${names.length > 1 ? 's' : ''} until ${until}.` : `Waits until ${until}.` };
}

// The steps before each plate. A spool set by hand is put in at the start; the planner gives no step for that.
function stepsOf(printer, input) {
  const P = printer.plates, all = P.map(p => (p.before || []).slice()), now = ((input && input.printers.find(q => q.id === printer.id)) || {}).loaded || [];
  for (const x of printer.places) if (x.fixed && x.codes.length && now[x.no - 1] !== x.codes[0]) {
    const i = P.findIndex(p => p.fils.some(f => f.place === x.no && f.code === x.codes[0]));
    if (i >= 0 && !all.slice(0, i + 1).flat().some(s => s.place === x.no && s.code === x.codes[0] && s.kind !== 'remove')) all[0].push({ kind: 'load', code: x.codes[0], place: x.no, at: 0 });
  }
  return all;
}
// Everything a person does at one printer, in order: [{t, kind, text, plate?, step?}]
function tasks(res, printer, input) {
  const out = [], P = printer.plates, steps = P.map(() => []), at = (no, into) => spot(printer, no, into);
  const place = (id, no) => spot(res.printers.find(q => q.id === id) || printer, no);
  // a spool that can be put in before an earlier plate goes with that one
  stepsOf(printer, input).forEach((l, i) => { for (const s of l) { let j = s.spare ? i : P.findIndex(x => x.start >= s.at - 1); if (j < 0 || j > i) j = i; steps[j].push({ s, i }); } });
  const again = (code, t) => res.printers.some(q => q.plates.some(p => (p.before || []).some(s => s.code === code && s.kind !== 'remove' && s.at > t)));
  P.forEach((p, i) => {
    const w = waits(res, input, printer, i), todo = steps[i].sort((a, b) => a.s.at - b.s.at).map(x => x.s), did = new Set();
    const off = t => { if (i) out.push({ t, kind: 'off', text: `Take plate ${P[i - 1].no} off.` }); }, late = w && w.night;
    if (!late) off(P[i - 1] && P[i - 1].end);
    if (w) out.push({ t: w.from, kind: 'wait', text: w.text });
    if (late) off(Math.max(w.from, Math.min(p.start - 5, ...todo.map(s => s.at))));                      // (nobody takes it off at night)
    for (const s of todo) {
      if (did.has(s)) continue;
      const l = label(s.code), fresh = s.kind === 'remove' && !s.to && todo.find(o => o.kind === 'load' && !o.spare && o.place === s.place && o.code === s.code && o.at === s.at);
      if (fresh) did.add(fresh);
      out.push({ t: s.at, kind: s.kind, step: s, also: fresh || undefined, text:
        fresh ? `Put a new ${l} spool ${at(s.place, true)}. The old one has too little left for this plate.` :
        s.spare ? `Have ${s.kind === 'move' ? `the ${l} spool from ${nameOf(res, s.from)}, ${place(s.from, s.fromPlace)},` : `a new ${l} spool`} ready. It goes ${at(s.place, true)} when the one there runs out.` :
        s.kind === 'move' ? `Move the ${l} spool from ${nameOf(res, s.from)}, ${place(s.from, s.fromPlace)}, to ${printer.name}, ${at(s.place)}.` :
        s.kind === 'remove' && printer.hand ? `Put the ${l} spool away${s.to ? `: it goes to ${nameOf(res, s.to)}` : ''}.` :
        s.kind === 'remove' ? `Take the ${l} spool out of ${at(s.place)}${s.to ? ` and keep it for ${nameOf(res, s.to)}` : ''}${todo.some(o => o !== s && o.kind !== 'remove' && !o.spare && o.place === s.place && o.code === s.code) ? s.to ? '. Another one goes in for this plate' : '. Too little is left on it for this plate' : !s.to && again(s.code, s.at) ? ' and keep it for later' : ''}.` : printer.hand ? `Have the ${l} spool ready.` : `Load ${l} ${at(s.place, true)}.` });
    }
    out.push({ t: p.start, kind: 'start', plate: p, text: `Start plate ${p.no} of ${p.of}.` });
  });
  if (P.length) out.push({ t: P[P.length - 1].end, kind: 'end', text: `Take plate ${P[P.length - 1].no} off. ${printer.name} is done.` });
  // spools that leave for another printer
  for (const q of res.printers) for (const p of q.plates) for (const s of p.before || []) if (s.kind === 'move' && s.from === printer.id) {
    const i = out.findIndex(x => Math.round(x.t) > Math.round(s.at));
    out.splice(i < 0 ? out.length : i, 0, { t: s.at, kind: 'gone', text: `The ${label(s.code)} spool ${at(s.fromPlace, true)} goes to ${q.name}.` });
  }
  return out;
}
const reason = w => w ? cap(w).replace(/[^.]$/, '$&.') : '';
const about = (res, p) => `Takes about ${span(p.minutes)}, done ${when(res.start, p.end)}.`;
const from = (printer, f) => `${label(f.code)} from ${spot(printer, f.place)}`;
// how many spools of a filament the plan has in use: every load from the shelf is a new one, unless one was put back there before
function inUse(res, input, code) {
  let shelf = 0, n = 0; const all = [];
  for (const q of res.printers) for (const s of stepsOf(q, input).flat()) if (s.code === code && s.kind !== 'move') all.push({ s, q });
  all.sort((a, b) => a.s.at - b.s.at || (a.s.kind === 'load') - (b.s.kind === 'load'));
  for (const { s, q } of all) {
    if (s.kind === 'remove') { if (s.to || !all.some(o => o.q === q && o.s.kind === 'load' && o.s.at === s.at && o.s.place === s.place)) shelf++; }
    else if (shelf) shelf--; else n++;
  }
  return n;
}
// what one has to have: remarks per filament
function ready(res, input) {
  return (res.spools || []).map(s => {
    const has = s.have, added = s.added || 0, total = has + (s.buy || 0) + added, n = Math.min(Math.max(1, s.need || 1, inUse(res, input, s.code)), Math.max(1, total)), extra = Math.max(0, Math.min(added, n - has - (s.buy || 0))), notes = [];
    if (s.buy > 0) notes.push(`Buy ${s.buy} more: this plan uses more than ${has === 1 ? 'one spool holds' : has ? `${has} spools hold` : 'you have'}.${input.sets && s.buy > 2 ? ` That is ${kilos(s.grams)} in all.` : ''}`);
    if (added) notes.push(extra ? `${extra === 1 ? 'One is' : `${extra} are`} added in this plan, only to save time.` : 'The one you added is not used.');
    else if (!s.buy && n > Math.max(1, s.need)) notes.push(s.need > 1 ? `${s.need} have enough filament. ${n - s.need === 1 ? 'One more' : `${n - s.need} more`} only saves time.` : n === 2 ? 'One has enough filament. The second only saves time.' : 'One has enough filament. The others only save time.');
    return { ...s, n, notes };
  });
}
const WORTH = 10;                       // minutes a better plan must save to replace the one on the screen
const ESTIMATE = 'Times are estimates, about 15 percent either way. A printer waits if nobody is there to change the plate.';
const estimate = ps => { const P = node ? require('./printers.js') : root.Printers; return ps.some(p => P && P.get(p.bed)) ? 'Times are estimates. On printers of other makers than Bambu Lab they can be off by 30 percent. A printer waits if nobody is there to change the plate.' : ESTIMATE; };

// when the cabinets of an arrangement are complete, a line for each kind
function done(res, input) {
  const by = new Map(); res.cabinets.forEach((c, i) => { const s = input.sets[i]; (by.get(s.item) || by.set(s.item, []).get(s.item)).push(c.done); });
  return [...by].map(([item, l]) => { const s = input.sets.find(x => x.item === item), a = Math.min(...l), b = Math.max(...l); return { name: s.name, n: l.length, at: a, text: l.length < 2 ? `complete ${when(res.start, a)}` : `the first of ${l.length} complete ${when(res.start, a)}, all of them ${when(res.start, b)}` }; }).sort((a, b) => a.at - b.at);
}
const cabinetsOf = (res, input) => input.sets ? input.sets.filter(s => !s.loose).length : res.cabinets ? res.cabinets.length : 1;
const unplacedFor = (u, input) => input.sets && u.cabinets ? ` For ${setNames(input, u.cabinets)}.` : '';

function text(res, input = {}) {
  const L = [], ps = working(res), n = cabinetsOf(res, input);
  L.push('Print plan', `${many(n, 'cabinet')} on ${many(ps.length, 'printer')}. Start at ${clock(r5(res.start))}.`, `Everything is done ${when(res.start, res.minutes)}, after ${span(res.minutes)}.`);
  if (input.sets) for (const x of done(res, input)) L.push(`${x.name}: ${x.text}.`);
  else if (n > 1) for (const c of res.cabinets) L.push(`Cabinet ${c.n} is complete ${when(res.start, c.done)}.`);
  L.push(estimate(ps));
  if ((res.unplaced || []).length) { L.push('', 'Not in this plan'); for (const u of res.unplaced) L.push(`- ${u.name} ×${u.qty}. ${reason(u.why)}${unplacedFor(u, input)}`.trim()); }
  L.push('', 'Have ready');
  for (const s of ready(res, input)) L.push(`- ${label(s.code)}: ${many(s.n, 'spool')}, ${grams(s.grams)}.${s.notes.length ? ' ' + s.notes.join(' ') : ''}`);
  for (const p of ps) {
    L.push('', `${p.name}: ${many(p.plates.length, 'plate')}, done ${when(res.start, p.minutes)}`);
    for (const x of tasks(res, p, input)) {
      L.push(`${cap(when(res.start, x.t))}: ${x.text}`);
      if (x.plate) L.push(`    ${about(res, x.plate)}`, `    On it: ${partsText(x.plate.parts)}.`, `    Filament: ${x.plate.fils.map(f => from(p, f)).join(', ')}.`,
        ...[cabs(x.plate, n, input), x.plate.sharing, x.plate.runsOut && runsOut(p, x.plate)].filter(Boolean).map(s => '    ' + s));
    }
  }
  return L.join('\n') + '\n';
}

// ---- small drawing helpers
const dot = code => { const f = fil(code); return `<i class="pv-dot" style="--c:${esc(f.hex)}"></i>`; };
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CLOCK = svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>'), PIN = svg('<path d="M9 3h6l-1 7 4 4H6l4-4-1-7zM12 14v7"/>'), IN = svg('<path d="M12 4v14M6 12l6 6 6-6"/>'), OUT = svg('<path d="M12 20V6M6 12l6-6 6 6"/>');
// the new HTML into the old element: what has the same data-key stays the same element, so nothing jumps or loses its focus
function morph(a, b) {
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(name === 'open' && a.tagName === 'DETAILS')) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  if (a.tagName === 'INPUT') a.checked = b.hasAttribute('checked');
  const key = n => n.nodeType === 1 ? n.dataset.key : undefined, old = new Map();
  for (const n of a.childNodes) if (key(n)) old.set(key(n), n);
  let at = a.firstChild;
  for (const n of [...b.childNodes]) {
    let o = key(n) ? old.get(key(n)) : at;
    if (!key(n)) while (o && key(o)) o = o.nextSibling;
    if (o && o.nodeType === n.nodeType && o.nodeName === n.nodeName) {
      if (o !== at) a.insertBefore(o, at); else at = at.nextSibling;
      if (n.nodeType === 1) morph(o, n); else if (o.data !== n.data) o.data = n.data;
    } else a.insertBefore(n, at);
    old.delete(key(n));
  }
  while (at) { const n = at.nextSibling; a.removeChild(at); at = n; }
  for (const n of old.values()) if (n.parentNode === a) a.removeChild(n);
}
function paint(el, html) { const t = document.createElement('template'); t.innerHTML = html; const b = document.createElement(el.tagName); for (const { name, value } of [...el.attributes]) b.setAttribute(name, value); b.append(t.content); morph(el, b); }

// ---- time scale: whole hours of the clock, few enough to read
function scale(start, end, width) {
  const n = Math.max(2, Math.floor(width / 78)), step = [60, 120, 180, 240, 360, 720, 1440, 2880, 4320, 10080].find(s => end / s <= n) || 20160;
  const ticks = [];
  for (let m = Math.ceil(start / step) * step; m - start <= end; m += step) { const c = m % 1440; ticks.push({ t: m - start, text: c === 0 ? `day ${m / 1440 + 1}` : c === 720 ? 'noon' : `${(c / 60) % 12} ${c < 720 ? 'am' : 'pm'}` }); }
  while (ticks.length > 1 && (1 - ticks[ticks.length - 1].t / end) * width < 24) ticks.pop();      // no room for its text
  if (!ticks.length || ticks[0].t / end * width > 80) ticks.unshift({ t: 0, text: clock(start).replace(':00', '') });
  return ticks;
}
function nights(awake, start, end) {
  if (!awake || awake.to - awake.from >= 1440) return [];
  const out = [];
  for (let d = -1440; d + awake.to - start < end; d += 1440) { const a = Math.max(0, d + awake.to - start), b = Math.min(end, d + 1440 + awake.from - start); if (b > a) out.push([a, b]); }
  return out;
}

// ---- the plan on paper: black on white, one sheet per printer
function paper(res, input, title) {
  const ps = working(res), n = cabinetsOf(res, input), end = Math.max(1, res.minutes), box = '<i class="pv-box"></i>', pc = t => (t / end * 100).toFixed(2);
  const bars = ps.map(p => `<tr><th>${esc(p.name)}</th><td><div class="pv-pbar">${p.plates.map(x => `<span style="left:${pc(x.start)}%;width:${pc(x.end - x.start)}%">${(x.end - x.start) / end > .03 ? `<b>${x.no}</b>` : ''}</span>`).join('')}</div></td><td>done ${esc(when(res.start, p.minutes))}</td></tr>`).join('');
  return `<section><h1>${esc(title || 'Print plan')}</h1>
  <p>${many(n, 'cabinet')} on ${many(ps.length, 'printer')}. Start at ${esc(clock(r5(res.start)))}. Everything is done <b>${esc(when(res.start, res.minutes))}</b>, after ${span(res.minutes)}.</p>
  ${input.sets ? `<p>${done(res, input).map(x => `<b>${esc(x.name)}</b>: ${esc(x.text)}.`).join('<br>')}</p>` : n > 1 ? `<p>${res.cabinets.map(c => `Cabinet ${c.n} is complete ${esc(when(res.start, c.done))}.`).join('<br>')}</p>` : ''}
  ${ps.length > 1 ? `<table class="pv-bars">${bars}</table><p class="pv-small">The numbers are the plates. The list for each printer is on the next pages.</p>` : ''}
  ${res.unplaced.length ? `<h2>Not in this plan</h2><ul>${res.unplaced.map(u => `<li>${esc(u.name)} ×${u.qty}. ${esc(reason(u.why) + unplacedFor(u, input))}</li>`).join('')}</ul>` : ''}
  <h2>Have ready</h2><table class="pv-ready"><tbody>${ready(res, input).map(s => `<tr><td>${box}</td><td>${esc(label(s.code))}<small> ${esc(number(s.code))}</small></td><td>${many(s.n, 'spool')}</td><td>${grams(s.grams)}</td><td>${s.notes.map(esc).join(' ')}</td></tr>`).join('')}</tbody></table>
  <p class="pv-small">${estimate(ps)}</p></section>` + ps.map(p => `<section class="pv-sheet-p"><table class="pv-steps"><thead><tr><th colspan="3"><h2>${esc(p.name)}</h2><p>${many(p.plates.length, 'plate')}, done ${esc(when(res.start, p.minutes))}. Work from top to bottom.</p></th></tr></thead><tbody>${tasks(res, p, input).map(x =>
    `<tr class="${x.kind}"><td>${x.kind === 'gone' || x.kind === 'wait' ? '' : box}</td><td>${esc(cap(when(res.start, x.t)))}</td><td><b>${esc(x.text)}</b>${x.plate ? `<p>${esc(about(res, x.plate))}</p><p>On it: ${esc(partsText(x.plate.parts))}. ${esc(cabs(x.plate, n, input))}</p><p>Filament: ${x.plate.fils.map(f => esc(from(p, f))).join(', ')}.</p>${x.plate.sharing ? `<p>${esc(x.plate.sharing)}</p>` : ''}${x.plate.runsOut ? `<p>${esc(runsOut(p, x.plate))}</p>` : ''}` : ''}</td></tr>`).join('')}</tbody></table></section>`).join('');
}

function mount(el, opts) {
  // opts.many: an arrangement of cabinets. { search, suggest, effects: the planner in a worker; ticks: { has, set }, files(printer) -> [{ from, to }], before(input, res), known: a plan from before }
  const E = engine(opts.planner), doc = el.ownerDocument, M = opts.many || null;
  const copy = o => JSON.parse(JSON.stringify(o));
  let input = opts.input, base = null, res = null, before = null, diff = null, past = [], turn = 0, busy = '', sug = null, compare = false, auto = null, broken = false;
  let other = null;                                                  // the plan for the other goal: { key, res }
  let sel = {}, all = {}, tab = '', files = {}, told = {}, end = 0, width = 800, menu = null, drag = null;
  el.classList.add('pv');
  const main = doc.createElement('div'), dlg = doc.createElement('dialog'), sheet = doc.createElement('div');
  main.className = 'pv-main'; dlg.className = 'pv-menu'; dlg.setAttribute('aria-labelledby', 'pv-mt'); sheet.className = 'pv-paper';
  el.append(main, dlg); doc.body.append(sheet);
  const many1 = () => input.printers.length > 1;
  base = { look: copy(opts.look || input.look || {}) };            // opts.look: the look of the design itself

  // ---- working in slices
  const later = f => setTimeout(f, M ? 100 : 0);
  // Big jobs have more ways to share the plates than anyone wants to wait for: after this much work (ms) the best plan so far counts, and the page says so
  const LONGEST = 20000;
  const clocked = job => { if (M) return job; let spent = 0; const o = { cut: false, list: () => job.list(), result: () => { const r = job.result(); if (o.cut) r.cut = true; return r; },
    step: ms => { const t = performance.now(); if (job.step(ms)) return true; spent += performance.now() - t; return o.cut = spent > LONGEST; } }; return o; };
  function slices(job, mine, done) {
    const go = () => { if (mine !== turn) { if (job.stop) job.stop(); return; } let end; try { end = job.step(12); if (M && busy === 'plan') { if (job.first && !job.seen) { job.seen = true; res = job.first; main.style.minHeight = ''; count(); draw(); } progress(job.progress); } } catch (e) { fail(e); return; } if (end) done(); else later(go); };
    later(go);
  }
  function fail(e) { busy = ''; broken = true; if (root.console) root.console.error(e); draw(); }
  function replan(from) {
    const mine = ++turn; broken = false; sug = null; busy = 'plan'; end = 0;
    const settled = () => { busy = ''; count(); draw(); hints(mine); if (compare) reference(); };
    let job;
    if (M) {                                                             // in a worker: its first plan shows as soon as it is there
      other = null; now = job = M.search(input, from); if (!from) res = null; draw();
      slices(job, mine, () => { now = null; res = job.result(); main.style.minHeight = ''; settled(); });
      return;
    }
    if (from) {                                                          // after a tap: an answer at once, then a better one only if it is worth new plates
      try { res = E.quick(input, from); count(); draw(); job = clocked(E.search(input, res)); } catch (e) { fail(e); return; }
      slices(job, mine, () => { const r = job.result(); if (left1(r) < left1(res) || res.minutes - r.minutes >= WORTH || (few() && plates(r) < plates(res))) res = r; settled(); });
      return;
    }
    // a first plan: nothing on the screen to start from, so the rough one is only shown when the search takes long
    main.style.minHeight = main.offsetHeight + 'px'; res = null; draw();
    try { job = clocked(E.search(input, null)); } catch (e) { fail(e); return; }
    setTimeout(() => { if (mine !== turn || busy !== 'plan') return; try { const r = job.result(); res = r.printers.some(p => p.plates.length) ? r : E.quick(input, null); } catch (e) { return; } main.style.minHeight = ''; draw(); }, 1500);
    slices(job, mine, () => { res = job.result(); main.style.minHeight = ''; settled(); });
  }
  let now = null;
  const progress = v => { const b = main.querySelector('.pv-run progress'); if (b) b.value = v; };
  function hints(mine) {
    let job; busy = 'hints'; draw();
    try { job = clocked(M ? M.suggest(input, res) : E.suggest(input, res)); } catch (e) { sug = []; busy = ''; draw(); return; }
    slices(job, mine, () => { sug = job.list(); busy = ''; draw(); second(); });
  }
  // the goal: done soonest, or few plates; the plan for the other one is worked out too, so that both can be compared before choosing
  const few = () => input.goal === 'plates', plates = r => r.printers.reduce((n, p) => n + p.plates.length, 0);
  const turned = () => { const n = copy(input); if (few()) delete n.goal; else n.goal = 'plates'; return n; };
  // an arrangement has a third goal: one cabinet after the other. The plans for the others are worked out one by one
  const GOALS = ['', 'plates', 'whole'], withGoal = g => { const n = copy(input); if (g) n.goal = g; else delete n.goal; return n; }, others = new Map(), goalNow = () => input.goal || '';
  const goalKey = g => JSON.stringify({ ...input, goal: g, setup: 0, start: input.awake ? input.start : 0 }), goalRes = g => g === goalNow() ? res : (others.get(goalKey(g)) || {}).res || null;
  const goalList = () => cabinetsOf(res, input) > 1 ? GOALS : GOALS.slice(0, 2);
  function rest() {
    if (paused) return;
    const g = goalList().find(g => !goalRes(g)); if (g === undefined) return;
    const key = goalKey(g), mine = turn, job = M.search(withGoal(g), null);
    const go = () => { if (mine !== turn) { job.stop(); return; } let end; try { end = job.step(); } catch (e) { return; } if (!end) { later(go); return; } if (others.size > 8) others.clear(); others.set(key, { res: job.result() }); draw(); if (opts.onKnown) opts.onKnown(); rest(); };
    later(go);
  }
  function aimAt(g) {
    if (g === goalNow()) return;
    const known = goalRes(g), was = [goalKey(goalNow()), res], next = withGoal(g);
    if (M.started()) { const n = opts.many.before(next, res); if (n !== next) { past = []; before = null; input = n; replan(null); if (opts.onInput) opts.onInput(input); return; } }
    note(); before = res; input = next; sel = {}; compare = false; end = 0; sug = null; broken = false; if (busy !== 'plan') others.set(was[0], { res: was[1] });
    const mine = ++turn; if (known) { res = known; if (!input.awake) res.start = input.start; count(); draw(); hints(mine); } else replan(null);
    if (opts.onInput) opts.onInput(input);
  }
  function second() {
    if (M) { rest(); return; }
    const want = turned(), key = JSON.stringify(want); if (other && other.key === key) return;
    const mine = other = { key, res: null }, job = clocked(E.search(want, null));
    const go = () => { if (other !== mine) return; if (busy === 'plan' || JSON.stringify(turned()) !== key) { other = null; return; } if (!job.step(12)) { later(go); return; }
      const r = other.res = job.result();
      if (left1(r) === left1(res)) {                                      // the search for few plates sometimes finds the faster plan too: "Done soonest" is never the slower one
        if (few() && res.minutes < r.minutes) other.res = res;
        else if (!few() && res.minutes - r.minutes >= 5 && !Object.keys(files).length) { res = r; count(); hints(turn); return; }
      }
      draw(); };
    later(go);
  }
  function aim() {
    const want = turned(), known = other && other.res && other.key === JSON.stringify(want) ? other.res : null, was = { key: JSON.stringify(input), res };
    note(); before = res; input = want; sel = {}; compare = false; end = 0; sug = null; broken = false; const mine = ++turn;
    if (known) { res = known; other = busy === 'plan' ? null : was; count(); draw(); hints(mine); } else replan(null);
    if (opts.onInput) opts.onInput(input);
  }
  // the third way (stepplan.js) is another page: the card leads there
  const steps1 = () => opts.onSteps ? `<button type="button" class="card" data-key="goal-steps" data-do="steps" aria-pressed="false"><span><b>One drawer at a time</b><small>First bins or a drawer, then the cabinet: each step is of use at once</small></span></button>` : '';
  function goals(ps) {
    if (!ps.length) return '';
    if (M) return `<div class="cards pv-goals many" data-key="goals" role="group" aria-label="What matters most">${goalList().map(g => { const r = goalRes(g), on = g === goalNow(), first = r && Math.min(...r.cabinets.filter((c, i) => !input.sets[i].loose).map(c => c.done)); return `<button type="button" class="card" data-key="goal-${g}" data-do="aim" data-g="${g}" aria-pressed="${on}"><span><b>${{ '': 'Done soonest', plates: 'Fewest plates', whole: 'One cabinet after the other' }[g]}</b><small>${r ? `${many(plates(r), 'plate')}, ${span(r.minutes)}${g !== 'plates' && goalList().length > 2 ? `. First cabinet after ${span(first)}` : ''}` : 'Working it out…'}</small></span></button>`; }).join('')}${steps1()}</div>`;
    const o = other && other.res && other.key === JSON.stringify(turned()) ? other.res : null, line = r => r ? `${many(plates(r), 'plate')}, ${span(r.minutes)}` : 'Working it out…';
    const one = (on, name, r) => `<button type="button" class="card" data-key="goal-${name}" data-do="goal" data-on="${on}" aria-pressed="${on}"><span><b>${name}</b><small>${line(r)}</small></span></button>`;
    return `<div class="cards pv-goals${opts.onSteps ? ' many' : ''}" data-key="goals" role="group" aria-label="What matters most">${one(!few(), 'Done soonest', few() ? o : res)}${one(few(), 'Fewest plates', few() ? res : o)}${steps1()}</div>${[res, o].some(r => r && r.cut) ? `<p class="note" data-key="cut">This is a big job, so the planner stopped looking after about ${LONGEST / 1000} seconds. You see the best plans it found. There may be slightly better ones.</p>` : ''}`;
  }
  function count() { diff = before ? { sooner: r5(before.minutes - res.minutes), printers: E.compare(before, res).printers.filter(p => p.changed) } : null; }
  function note() { past.push({ input, res, before, diff, sug, base: copy(base) }); if (past.length > 50) past.shift(); }
  function change(next) {
    if (M && M.started()) { next = M.before(next, res); past = []; before = null; input = next; replan(null); if (opts.onInput) opts.onInput(input); return; }      // some of it is printed already: the rest is planned anew
    note(); before = res; input = next; replan(res);
    if (opts.onInput) opts.onInput(input);
  }
  function undo() {
    const p = past.pop(); if (!p) return;
    ++turn; busy = ''; broken = false; const was = res;
    ({ input, res, before, diff, sug, base } = p); end = 0; draw();
    if (!sug) replan(res);                                              // it was still being worked out
    if (opts.onInput) opts.onInput(input);
    say(was && res ? `Undone. Done ${when(res.start, res.minutes)}.` : 'Undone.');
  }
  // the very plan that Compare shows, when it is worked out
  function automatic() {
    const want = E.auto(input, base), known = auto && auto.res && auto.key === JSON.stringify(want) ? auto.res : null; compare = false;
    if (!known) { change(want); return; }
    if (M && M.started()) { change(want); return; }
    note(); before = res; input = want; res = known; end = 0; sug = null; broken = false; count(); hints(++turn);
    if (opts.onInput) opts.onInput(input);
  }
  function reference() {
    const want = E.auto(input, base), key = JSON.stringify(want);
    if (auto && auto.key === key) return;
    auto = { key, res: null }; const mine = auto, job = M ? M.search(want, null) : clocked(E.search(want, null));
    const go = () => { if (auto !== mine) return; if (job.step(12)) { auto.res = job.result(); draw(); } else later(go); };
    later(go);
  }
  const byHand = () => (input.fixed || []).length + (input.without || []).length > 0;
  const differs = () => byHand() || JSON.stringify(input.look || {}) !== JSON.stringify(base.look || {}) || newSpools({}, input.added) > 0;
  const say = t => { const s = main.querySelector('.pv-say'); if (s) s.textContent = t; };

  // ---- drawing
  function draw() {
    if (!res) { paint(main, broken ? `<p class="pv-quiet">The plan could not be made.</p>` : M ? `<div class="pv-first">${running('Working out the plan')}</div>` : '<p class="pv-quiet pv-first" role="status">Working out the plan…</p>'); return; }
    const ps = working(res), solo = !many1(), had = doc.activeElement, inside = had && main.contains(had);
    end = Math.max(end, 1, ...res.printers.map(p => p.minutes), ...(compare && auto && auto.res ? auto.res.printers.map(p => p.minutes) : []));
    const track = Math.max(200, width - 26), ticks = solo ? [] : scale(res.start, end * 1.02, track), dark = nights(input.awake, res.start, end * 1.02);
    const X = { solo, ticks, dark, end: end * 1.02, track };
    paint(main, head(ps, X) + left() + (compare && differs() ? versus() : '') + (solo ? '' : hintsBox()) +
      `<section data-key="printers" class="pv-printers">${solo ? '' : `<div class="pv-line"><h3>Printers</h3>${byHand() ? '<button type="button" class="linkish" data-do="free">Let the planner decide everything</button>' : ''}</div>`}
      ${res.printers.map(p => card(p, X)).join('')}${!solo && dark.length ? '<p class="note"><i class="pv-night-key"></i>Night: nobody changes plates.</p>' : ''}</section>` +
      readyBox() + (solo ? (sug && sug.length ? hintsBox() : '') : stepsBox(ps)) + (ps.length ? '<div class="actions" data-key="print"><button type="button" data-do="print">Print this plan on paper</button></div>' : ''));
    if (inside && !main.contains(had)) { const h = main.querySelector('.pv-done'); if (h) h.focus({ preventScroll: true }); }
    sheet.classList.toggle('on', !!el.offsetParent);
    if (!M) sheet.innerHTML = paper(res, input, opts.title);
  }
  if (M) root.addEventListener('beforeprint', onPaper);
  function onPaper() { if (res && el.offsetParent) sheet.innerHTML = paper(res, input, opts.title); }
  // a search in the worker: how far it is, and a way to end it
  const running = t => `<div class="pv-run" role="status"><span>${t}…</span><progress max="1" value="${now ? now.progress : 0}"></progress>${res ? '<button type="button" data-do="enough">Stop looking</button>' : ''}</div>`;
  // what is printed already, and what is still to do
  const isDone = x => !!M && M.ticks.has(x.key), openOf = p => p.plates.filter(x => !isDone(x));
  function todo() {
    const all = plates(res), open = res.printers.flatMap(openOf), g = open.reduce((a, x) => a + Object.values(x.grams).reduce((b, v) => b + v, 0), 0), old = M.made(input);
    const time = Math.max(0, ...res.printers.map(p => { const o = openOf(p); return o.length ? p.minutes - o[0].start : 0; })), some = open.length < all;
    return `<div class="pv-todo"><p>${some ? `<b>${open.length ? `Still to print: ${open.length} of ${many(all, 'plate')}` : 'Everything is printed'}</b>${open.length ? `, about ${span(time)}, ${kilos(g)} of filament` : ''}.` : `${many(all, 'plate')}, ${kilos(g)} of filament${buys() ? `, ${many(buys(), 'spool')} to buy` : ''}.`}${old ? ` ${many(old, 'part')} from an earlier plan ${old === 1 ? 'is' : 'are'} already printed.` : ''}</p>
      ${some ? `<progress max="${all}" value="${all - open.length}"></progress>` : ''}${some && open.length ? '<button type="button" data-do="rest">Plan the rest again, from now</button> ' : ''}${some || old ? `<button type="button" class="linkish" data-do="forget">${sure ? 'Tap again to forget what is printed' : 'Nothing is printed yet: start over'}</button>` : ''}</div>`;
  }
  const buys = () => (res.spools || []).reduce((a, s) => a + Math.max(0, s.buy || 0) + (s.added || 0), 0);
  function whenDone() {
    const l = done(res, input).map(x => `<li><b>${esc(x.name)}</b> ${esc(x.text)}</li>`);
    return l.length < 2 && cabinetsOf(res, input) < 2 ? '' : `<details class="pv-when" data-key="when"${l.length < 5 ? ' open' : ''}><summary>When each cabinet is complete</summary><ul>${l.join('')}</ul></details>`;
  }
  const left1 = r => r.unplaced.reduce((n, u) => n + u.qty, 0);
  function head(ps) {
    const n = res.cabinets.length, one = res.cabinets;
    let d = '';
    if (broken) d = 'This change does not work. Undo takes it back.';
    else if (diff) {
      const s = diff.sooner, gone = left1(res) - left1(before), names = diff.printers.map(p => nameOf(res, p.id));
      if (gone > 0) d = `<b>${many(gone, 'part')} fewer in this plan than before.</b>`;
      else if (gone < 0) d = `<b>${many(-gone, 'more part')} in this plan than before.</b>`;
      else d = `<b class="${s > 0 ? 'good' : ''}">${s ? `${span(Math.abs(s))} ${s > 0 ? 'sooner' : 'later'} than before.` : 'As fast as before.'}</b> ${plates(res) !== plates(before) ? `${many(Math.abs(plates(res) - plates(before)), 'plate')} ${plates(res) < plates(before) ? 'fewer' : 'more'}. ` : ''}${names.length ? `New plates on ${esc(list(names))}.` : 'No plates changed.'}`;
    }
    return `<section data-key="head" class="pv-head"><div class="pv-line"><h2 class="pv-done" tabindex="-1">${ps.length ? `Done ${esc(when(res.start, res.minutes))}` : 'Nothing to print'}</h2>
      ${past.length || compare || differs() ? `<div class="pv-tools">${past.length ? '<button type="button" data-key="undo" data-do="undo">Undo</button>' : ''}${differs() || compare ? `<button type="button" data-key="cmp" data-do="compare" aria-pressed="${compare}">Compare</button>` : ''}</div>` : ''}</div>
      <p class="pv-total">${ps.length ? `${span(res.minutes)} in all, if you start at ${esc(clock(r5(res.start)))}.` : ''}</p>
      ${M ? ps.length ? todo() + whenDone() : '' : n > 1 && ps.length ? `<p>${n > 6 ? `First cabinet complete ${esc(when(res.start, one[0].done))}, second ${esc(when(res.start, one[1].done))}, last ${esc(when(res.start, Math.max(...one.map(c => c.done))))}.` : one.map(c => `<span class="pv-cab">Cabinet ${c.n}: <b>${esc(when(res.start, c.done))}</b></span>`).join(' ')}</p>` : ''}
      ${goals(ps)}<p class="pv-say" role="status">${d}</p>${busy === 'plan' ? M ? running('Looking for a better plan') : '<p class="pv-busy">Looking for a better plan…</p>' : `<p class="note pv-est">${estimate(ps)}</p>`}</section>`;
  }
  // parts that cannot be printed with these spools
  function left() {
    if (!res.unplaced.length) return '';
    const by = new Map(); for (const u of res.unplaced) { const k = (u.why || '') + '|' + (u.way || '') + (u.fix ? u.fix.text : ''); (by.get(k) || by.set(k, []).get(k)).push(u); }
    return `<section data-key="left" class="notice calm pv-left"><b>These parts are not in the plan</b>${[...by.values()].map(us => `<div>${M ? us.map(u => `<p>${esc(partsText([u]) + '.' + unplacedFor(u, input))}</p>`).join('') : `<p>${esc((node ? require('./where.js') : root.Where).gather(us).join(', '))}</p>`}<p class="note">${esc(reason(us[0].why))}</p>${us[0].way && opts.wayOut && opts.wayOut(us[0].way) ? `<button type="button" data-do="way" data-k="${esc(us[0].way)}">${esc(opts.wayOut(us[0].way)[0])}</button>` : ''}${us[0].fix ? `<button type="button" data-do="fix" data-i="${res.unplaced.indexOf(us[0])}">${esc(us[0].fix.text)}</button>` : ''}</div>`).join('')}</section>`;
  }
  function look() {
    const l = input.look || {}, b = base.look || {}, t = [];
    if (JSON.stringify(l) === JSON.stringify(b)) return '';
    if (l.names && l.names !== b.names) t.push(l.names === 'none' ? 'The parts carry no names.' : 'The part names are engraved, not printed in a second color.');
    if (l.symbols && l.symbols !== b.symbols) t.push(`The unlock levers are plain${!input.parts.some(p => p.subs.some(s => s.use === 'lock')) ? '' : l.symbols === 'none' ? ', and there are no lock symbols' : ', and the lock symbols are engraved'}.`);
    for (const [p, m] of Object.entries(l.textAs || {})) for (const [a, c] of Object.entries(m)) t.push(`On ${nameOf(res, p)} the names are in ${label(c)} instead of ${label(a)}.`);
    for (const [a, c] of Object.entries(l.same || {})) t.push(`${label(c)} is used instead of ${label(a)}.`);
    return t.length ? `<p class="pv-look">${esc(t.join(' '))} <button type="button" class="linkish" data-do="look">Back to your design</button></p>` : '';
  }
  const need = s => { const n = newSpools(input.added, s.change.added); return n ? `Needs ${n === 1 ? 'one more spool' : `${n} more spools`}${s.grams ? `, uses ${grams(s.grams)} of ${n === 1 ? 'it' : 'them'}` : ''}.` : ''; };
  function hintsBox() {
    let b;
    if (sug === null) b = `<p class="pv-quiet">${busy ? 'Working out what would make it faster…' : ''}</p>`;
    else if (!sug.length) b = '<p class="pv-quiet">This plan is about as fast as these printers can go.</p>';
    else b = `<ol class="pv-sug">${sug.slice(0, 4).map((s, i) => `<li><div><b>${esc(s.text)}: <span class="good">${span(s.saves)} sooner</span></b>
      <span class="note">${s.kind === 'free' ? 'Costs nothing.' : s.kind === 'look' ? `Changes the look. ${esc(s.looks || '')} ` : ''}${need(s)}</span></div><button type="button" data-do="try" data-i="${i}" aria-label="Try it: ${esc(s.text)}">Try it</button></li>`).join('')}</ol>`;
    return `<section data-key="hints" class="pv-hints"><h3>Suggestions</h3>${b}${look()}</section>`;
  }
  // the places in use, and enough empty ones to fill a row of four
  // (and the outside holder, where this job has a filament that goes nowhere else)
  function placesOf(p) {
    const F = Facts(), n = p.places.length;
    return p.places.some(x => x.outside) || n < 2 || !F || !res.spools.some(s => F.feed(p.bed, fil(s.code).type) === 'outside') ? p.places : [...p.places, { no: n + 1, outside: true, fixed: false, codes: [] }];
  }
  function shown(q, few) {
    const p = { places: placesOf(q), id: q.id };
    if (all[p.id] && !few) return p.places;
    let left = Math.max(1, 4 - p.places.filter(x => x.codes.length).length);
    return p.places.length < 6 ? p.places : p.places.filter(x => x.codes.length || x.outside || left-- > 0);
  }
  function place(p, x) {
    const c = x.codes, fixed = x.fixed && c.length, sole = onlyFor(p.bed, x.no), out = outside(p, x), idle = fixed && !p.plates.some(q => q.fils.some(f => c.includes(f.code))), t = !c.length ? sole ? `Empty, only for ${sole}` : 'Empty' : c.length === 1 ? label(c[0]) : c.length === 2 && fil(c[0]).typeName === fil(c[1]).typeName ? `${fil(c[0]).name}, then ${fil(c[1]).name}` : `${label(c[0])}, then ${c.length - 1 === 1 ? label(c[1]) : `${c.length - 1} others`}`;
    return `<button type="button" class="pv-place${c.length ? '' : ' empty'}" data-key="${esc(p.id)}-${x.no}" data-do="place" data-p="${esc(p.id)}" data-n="${x.no}"${c.length ? ' draggable="true"' : ''} aria-haspopup="dialog" aria-label="${esc(`${p.name}, ${spot(p, x.no)}: ${t}${fixed ? ', set by you' : ''}${idle ? ', not used' : ''}. Change`)}">
      <span class="pv-no${out ? ' out' : ''}">${out ? 'Outside holder' : x.no}</span>${c.length ? `<span class="pv-dots">${c.slice(0, 3).map(dot).join('')}</span>` : ''}<span class="pv-what">${esc(t)}${idle ? '<small>Not used</small>' : ''}</span>${fixed ? `<span class="pv-pin">${PIN}</span>` : ''}</button>`;
  }
  function bar(p, X, ghost) {
    const pc = t => (t / X.end * 100).toFixed(3) + '%', cur = ghost ? null : p.plates.find(x => x.key === sel[p.id]), moves = [];
    if (!ghost) for (const q of res.printers) for (const x of q.plates) for (const s of x.before || []) if (s.kind === 'move' && (q.id === p.id || s.from === p.id)) moves.push({ s, into: q.id === p.id, other: q.id === p.id ? nameOf(res, s.from) : q.name });
    moves.sort((a, b) => a.s.at - b.s.at);
    const idle = ghost ? [] : p.plates.map((x, i) => waits(res, input, p, i)).filter(Boolean);
    for (const w of idle) { for (const c of w.codes || []) { const i = moves.findIndex(m => m.into && m.s.code === c && m.s.at > w.from - 1 && m.s.at <= w.until); if (i >= 0) moves.splice(i, 1, { ...moves[i], told: true }); } }
    return { moves, idle, html: `<div class="pv-bar${ghost ? ' ghost' : ''}"${ghost ? ' aria-hidden="true"' : ` role="group" aria-label="Plates on ${esc(p.name)}, in order" data-bar="${esc(p.id)}"`}>
      ${X.dark.map(([a, b]) => `<i class="pv-night" style="left:${pc(a)};width:${pc(b - a)}"></i>`).join('')}${X.ticks.map(t => `<i class="pv-tick" style="left:${pc(t.t)}"></i>`).join('')}
      ${idle.map(({ from: a, until: b }) => (b - a) / X.end * X.track > 44 ? `<span class="pv-wait" style="left:${pc(a)};width:${pc(b - a)}">waits</span>` : '').join('')}
      ${p.plates.map((x, i) => { const css = `left:${pc(x.start)};width:${pc(x.end - x.start)};--c:${fil(x.body).hex}${(x.colors || []).length > 1 ? `;--mix:linear-gradient(135deg,${x.colors.map((c, j, l) => `${fil(c).hex} ${Math.round(j / l.length * 100)}% ${Math.round((j + 1) / l.length * 100)}%`).join(',')})` : ''}`; return ghost ? `<span class="pv-plate" style="${css}"></span>` :
        `<button type="button" class="pv-plate${isDone(x) ? ' printed' : ''}" data-key="${esc(x.key)}" data-do="plate" data-p="${esc(p.id)}" data-k="${esc(x.key)}" tabindex="${(cur ? x === cur : !i) ? 0 : -1}" aria-pressed="${x === cur}" style="${css}" aria-label="${esc(`Plate ${x.name}, ${(x.colors || [x.body]).map(label).join(' and ')}, starts ${when(res.start, x.start)}, takes ${span(x.minutes)}: ${partsText(x.parts)}`)}"><b>${x.no}</b><small>${span(x.minutes)}</small></button>`; }).join('')}
      ${moves.map(m => `<i class="pv-mark ${m.into ? 'in' : 'out'}" style="left:${pc(m.s.at)}">${m.into ? IN : OUT}</i>`).join('')}</div>` };
  }
  function card(p, X) {
    const on = input.printers.find(q => q.id === p.id) || {}, using = !on.off, alone = input.printers.filter(q => !q.off).length < 2, no = (input.without || []).filter(w => w.printer === p.id);
    const sw = X.solo ? '' : `<label class="pv-use"><input type="checkbox" data-do="use" data-p="${esc(p.id)}"${using ? ' checked' : ''}${using && alone ? ' disabled' : ''}><span>Use for this job</span></label>`;
    const has = using && p.plates.length > 0, b = has && !X.solo ? bar(p, X) : null, cur = p.plates.find(x => x.key === sel[p.id]), old = files[p.id] && files[p.id] !== sign(p);
    const ch = diff && diff.printers.find(q => q.id === p.id), g = compare && auto && auto.res && differs() ? auto.res.printers.find(q => q.id === p.id) : null;
    return `<article data-key="p-${esc(p.id)}" class="pv-card${using ? '' : ' off'}">
      <div class="pv-cardhead"><h4>${esc(p.name)}</h4><p>${!using ? 'Not used for this job' : X.solo && has ? many(p.plates.length, 'plate') : has ? `Done <b>${esc(when(res.start, p.minutes))}</b>, ${many(p.plates.length, 'plate')}${ch && ch.plates.length && ch.plates.length < p.plates.length ? `. <span class="pv-new">New: ${ch.plates.length > 6 ? many(ch.plates.length, 'plate') : `plate${ch.plates.length > 1 ? 's' : ''} ${list(ch.plates)}`}</span>` : ''}` : 'Nothing to print here'}</p>${sw}</div>
      ${using ? `<div class="pv-places" role="group" aria-label="Spool places of ${esc(p.name)}">${shown(p).map(x => place(p, x)).join('')}</div>${placesOf(p).length > shown(p, true).length ? `<button type="button" class="linkish" data-key="all" data-do="all" data-p="${esc(p.id)}" aria-expanded="${!!all[p.id]}">${all[p.id] ? 'Show fewer places' : `Show all ${p.places.length} places`}</button>` : ''}` : ''}
      ${using && no.length ? no.map(w => `<p class="pv-without">${dot(w.code)}<span>No ${esc(label(w.code))} here: you removed it.</span><button type="button" class="linkish" data-do="allow" data-p="${esc(p.id)}" data-c="${esc(w.code)}">Allow it again</button></p>`).join('') : ''}
      ${b ? `${b.html}<div class="pv-axis" aria-hidden="true">${X.ticks.map(t => `<span${t.t ? '' : ' class="first"'} style="left:${(t.t / X.end * 100).toFixed(3)}%">${t.text}</span>`).join('')}</div>${g ? `<p class="note pv-ghostname">Automatic plan: ${g.plates.length ? `done ${esc(when(auto.res.start, g.minutes))}` : 'nothing here'}</p>${g.plates.length ? bar(g, X, true).html : ''}` : ''}
        ${lines(b)}
        ${cur ? `<div class="pv-cur" role="status"><b>Plate ${esc(cur.name)}</b> <span class="note">${esc(cap(when(res.start, cur.start)))} to ${esc(when(res.start, cur.end).replace(/^about /, ''))}</span><p>${esc(partsText(cur.parts))}. ${esc(cabs(cur, res.cabinets.length, input))}</p>${M ? tick(cur) : ''}<p class="pv-fils">${cur.fils.map(f => `<span>${dot(f.code)}${esc(label(f.code))}</span>`).join('')}</p>${cur.sharing ? `<p class="note">${esc(cur.sharing)}</p>` : ''}${cur.runsOut ? `<p>${esc(runsOut(p, cur))}</p>` : ''}</div>` : ''}` : ''}
      ${M && has ? fileList(p) : has && !(opts.noFiles && opts.noFiles()) ? `<div class="pv-get"><button type="button"${X.solo ? ' class="primary wide"' : ''} data-do="file" data-p="${esc(p.id)}"${X.solo ? '' : ` aria-label="Get print file for ${esc(p.name)}"`}>Get print file</button><span class="note" role="status">${old ? 'The plan changed since you got this file. Get it again.' : esc(told[p.id] || '')}</span></div>` : ''}
      ${has && X.solo ? steps(p) : ''}</article>`;
  }
  const tick = x => `<label class="pv-tickbox"><input type="checkbox" data-do="tick" data-k="${esc(x.key)}"${isDone(x) ? ' checked' : ''}><span>Printed<span class="sr"> plate ${x.no}</span></span></label>`;
  // the files of one printer, a few plates in each, and which of them are printed
  function fileList(p) {
    const F = M.files(p, input), no = opts.noFiles && opts.noFiles(), old = files[p.id] && files[p.id] !== sign(p), n = p.plates.length - openOf(p).length;
    return `<div class="pv-files" data-key="f-${esc(p.id)}">${F.map((f, i) => { const l = p.plates.slice(f.from, f.to), d = l.filter(isDone).length, t = `${F.length > 1 ? `File ${i + 1} of ${F.length}: ` : ''}${l.length > 1 ? `plates ${f.from + 1} to ${f.to}` : `plate ${f.to}`}`, at = M.writing() === p.id + i;
      return `<div class="pv-file"><span class="pv-fname">${cap(t)}<small>${d === l.length ? 'Printed' : `Prints from ${esc(when(res.start, l[0].start).replace(/^about /, ''))}${d ? `, ${d} printed` : ''}`}</small></span>${no ? '' : `<button type="button" data-do="part" data-p="${esc(p.id)}" data-i="${i}" aria-label="Get print file for ${esc(p.name)}, ${t}">${at ? 'Cancel' : 'Get print file'}</button>`}<label class="pv-tickbox"><input type="checkbox" data-do="ticks" data-p="${esc(p.id)}" data-i="${i}"${d === l.length ? ' checked' : ''}><span>${l.length > 1 ? 'All printed' : 'Printed'}</span></label></div>`; }).join('')}
      <p class="note" role="status">${old ? 'The plan changed since you got a file for this printer. Get it again.' : esc(told[p.id] || (n ? `${n} of ${many(p.plates.length, 'plate')} printed.` : ''))}</p></div>`;
  }
  // under the bar: what the printer waits for, and the spools that come and go, in order
  function lines(b) {
    const l = [...b.idle.filter(w => !w.night).map(w => ({ t: w.from, html: `<li>${CLOCK}<span>${esc(w.text)}</span></li>` })),
      ...b.moves.filter(m => !m.told).map(m => ({ t: m.s.at, html: `<li>${m.into ? IN : OUT}<span>${esc(cap(when(res.start, m.s.at)))}: ${esc(label(m.s.code))} ${m.into ? 'comes from' : 'goes to'} ${esc(m.other)}</span></li>` }))].sort((x, y) => x.t - y.t);
    const n = l.length > 4 ? 3 : l.length;
    return l.length ? `<ul class="pv-moves">${l.slice(0, n).map(x => x.html).join('')}${l.length > n ? `<li class="more">${l.length - n} more in the step list below</li>` : ''}</ul>` : '';
  }
  const sign = p => JSON.stringify([p.plates.map(x => [x.key, x.fils]), p.places.map(x => x.codes)]);
  function steps(p) {
    let last = '', T = tasks(res, p, input), more = '';
    if (M) {                                                             // a long list: what is printed is left out, and the first plates of the rest come first
      const open = openOf(p), a = open.length ? T.findIndex(x => x.plate === open[0]) : T.length, was = a < 1 ? -1 : T.slice(0, a).map(x => !!x.plate).lastIndexOf(true), n = all['s' + p.id] ? open.length : 10;
      let k = 0; T = T.slice(was + 1).filter(x => { const ok = k < n || (k === n && !x.plate && n === open.length); if (x.plate) k++; return ok && !(x.plate && isDone(x.plate)); });
      if (!open.length) return `<p class="pv-quiet" data-key="s-${esc(p.id)}">Everything for ${esc(p.name)} is printed.</p>`;
      if (open.length > 10) more = `<button type="button" class="linkish" data-key="m-${esc(p.id)}" data-do="longer" data-p="${esc(p.id)}">${n > 10 ? 'Show only the next 10 plates' : `Show all ${open.length} plates`}</button>`;
    }
    return `<ol class="pv-steplist" data-key="s-${esc(p.id)}">${T.map(x => { const w = cap(when(res.start, x.t)), t = w === last ? '' : w; last = w;
      return `<li class="${x.kind}"><span class="pv-time">${t ? esc(t) : `<span class="sr">${esc(w)}</span>`}</span><div><span class="pv-do">${x.step ? dot(x.step.code) : x.kind === 'wait' ? CLOCK : ''}<span>${esc(x.text)}</span></span>${x.plate ? `<p class="pv-on">${x.plate.parts.map(q => `<span>${esc(q.name)} ×${q.qty}</span>`).join('')}</p><p class="note">${esc(about(res, x.plate))}${p.hand && x.plate.fils.length > 1 ? ' The printer stops for each change of color. Put in the other filament then.' : ''} ${esc(cabs(x.plate, res.cabinets.length, input))}</p>${M ? tick(x.plate) : ''}<p class="note pv-fils">${x.plate.fils.map(f => `<span>${dot(f.code)}${esc(label(f.code))}, ${spot(p, f.place).replace('the ', '')}</span>`).join('')}</p>${x.plate.sharing ? `<p class="note">${esc(x.plate.sharing)}</p>` : ''}${x.plate.runsOut ? `<p class="pv-out">${esc(runsOut(p, x.plate))}</p>` : ''}` : ''}</div></li>`; }).join('')}</ol>${more}`;
  }
  function stepsBox(ps) {
    if (!ps.length) return '';
    const p = ps.find(q => q.id === tab) || ps[0];
    return `<section data-key="steps" class="pv-stepbox"><h3>Step by step</h3>${ps.length > 1 ? `<div class="pv-tabs" role="group" aria-label="Printer">${ps.map(q => `<button type="button" data-key="t-${esc(q.id)}" data-do="tab" data-p="${esc(q.id)}" aria-pressed="${q === p}">${esc(q.name)}</button>`).join('')}</div>` : ''}${steps(p)}</section>`;
  }
  function readyBox() {
    if (!res.spools.some(s => s.grams > 0)) return '';
    const rest = {}; if (M) for (const p of res.printers) for (const x of openOf(p)) for (const c in x.grams) rest[c] = (rest[c] || 0) + x.grams[c];
    const some = M && res.printers.some(p => openOf(p).length < p.plates.length);
    return `<section data-key="ready"><h3>Have ready</h3><ul class="pv-readylist">${ready(res, input).map(s => `<li>${dot(s.code)}<div>${esc(label(s.code))} <small class="note">${esc(number(s.code))}</small>${s.notes.map(t => `<span class="note${/^Buy/.test(t) ? ' pv-buy' : ''}">${esc(t)}</span>`).join('')}</div><span class="pv-n"><b>${many(s.n, 'spool')}</b><span class="note">${some ? `${kilos(rest[s.code] || 0)} still to print` : grams(s.grams)}</span></span></li>`).join('')}</ul></section>`;
  }
  function versus() {
    const a = auto && auto.res; if (!a) return '<section data-key="versus" class="pv-versus"><p class="pv-quiet">Working out the automatic plan…</p></section>';
    const moves = r => r.printers.reduce((n, p) => n + p.plates.reduce((k, x) => k + (x.before || []).filter(s => s.kind === 'move').length, 0), 0), plates = r => r.printers.reduce((n, p) => n + p.plates.length, 0);
    const rows = [['Takes', span(res.minutes), span(a.minutes)], ['Done', cap(when(res.start, res.minutes)), cap(when(a.start, a.minutes))], ['Plates', plates(res), plates(a)], ['Spools carried between printers', moves(res), moves(a)], ['Spools added to save time', newSpools({}, input.added), 0]];
    return `<section data-key="versus" class="pv-versus"><table><thead><tr><td></td><th scope="col">Your plan</th><th scope="col">Automatic</th></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table><button type="button" data-do="auto">Use the automatic plan</button></section>`;
  }

  // ---- the menu of one spool place
  const P = id => res.printers.find(p => p.id === id), here = (p, n) => placesOf(p).find(x => x.no === n);
  // where a spool goes in another printer: an empty place, else the one that is not set by hand and used least
  function target(p, code) {
    const can = placesOf(p).filter(x => goesIn(p, x, code)); if (!can.length) return null;
    const free = can.find(x => !x.codes.length); if (free) return { no: free.no };
    const use = x => p.plates.reduce((n, q) => n + (q.fils.some(f => f.place === x.no) ? q.minutes : 0), 0), open = can.filter(x => !x.fixed);
    const best = (open.length ? open : can).slice().sort((a, b) => use(a) - use(b) || b.no - a.no)[0];
    return { no: best.no, out: best.codes[0] };
  }
  function openMenu(pid, n) {
    menu = { p: pid, n, code: here(P(pid), n).codes[0] || null, best: null };
    drawMenu(); if (!dlg.open) dlg.showModal(); dlg.querySelector('.dbody').scrollTop = 0;
    const m = menu;
    if (M) { const job = M.effects(input, res, { printer: pid, place: n }), go = () => { if (menu !== m) { job.stop(); return; } try { if (!job.step()) { later(go); return; } m.best = job.list(); } catch (e) { m.best = []; } drawMenu(); }; later(go); return; }
    setTimeout(() => { if (menu !== m) return; try { m.best = E.effects(input, res, { printer: pid, place: n }) || []; } catch (e) { m.best = []; } drawMenu(); }, 30);
  }
  function drawMenu() {
    const p = P(menu.p), x = here(p, menu.n), c = menu.code, others = res.printers.filter(q => q.id !== p.id && !q.off), fixed = c && (input.fixed || []).some(f => f.printer === p.id && f.code === c);
    const fits = q => goesIn(p, x, q), idle = c && x.fixed && !p.plates.some(q => q.fils.some(f => x.codes.includes(f.code)));
    const best = new Map((menu.best || []).filter(b => b.saves >= 5 && fits(b.code)).map(b => [b.code, b])), known = res.spools.map(s => s.code).filter(fits), inHere = c => p.places.find(y => y.codes.includes(c));
    const codes = [...best.keys(), ...known.filter(q => !best.has(q) && !inHere(q)), ...known.filter(q => !best.has(q) && inHere(q))].filter(q => q !== c);
    const row = q => { const b = best.get(q), at = inHere(q); return `<li><button type="button" data-do="add" data-c="${esc(q)}">${dot(q)}<span>${esc(label(q))}${at ? `<small>Also ${spot(p, at.no, true)}</small>` : ''}</span>${b ? `<b class="good">${span(b.saves)} sooner</b>` : ''}</button></li>`; };
    const from = others.flatMap(q => q.places.filter(y => y.codes.length).map(y => ({ q, y, c: y.codes[0] }))).filter(o => o.c !== c && fits(o.c));
    paint(dlg, `<div class="dhead"><h2 id="pv-mt">${esc(p.name)}, ${spot(p, x.no)}</h2><button type="button" class="primary" data-do="close">Done</button></div><div class="dbody">
      ${c ? `${x.codes.length > 1 ? `<p class="note">This place holds ${x.codes.length} spools, one after the other.</p><div class="chips">${x.codes.map(q => `<button type="button" data-do="which" data-c="${esc(q)}" aria-pressed="${q === c}">${dot(q)} ${esc(fil(q).name)}</button>`).join('')}</div>` : ''}
        <p class="pv-now">${dot(c)}<b>${esc(label(c))}</b></p><p class="note">${fixed ? 'You set this. It stays here.' : 'The planner chose this.'}${idle ? ' This plan does not use it.' : ''}</p>
        <div class="pv-acts">${fixed ? '<button type="button" data-do="release">Let the planner decide</button>' : `<button type="button" data-do="keep">${PIN}Keep it here</button>`}
        ${others.filter(q => !q.places.some(y => y.codes.includes(c))).map(q => { const t = target(q, c); return !t ? '' : `<button type="button" data-do="to" data-p="${esc(q.id)}" data-n="${t.no}">Move it to ${esc(q.name)}<small>${spot(q, t.no)}${t.out ? `, instead of ${esc(fil(t.out).name)}` : ''}</small></button>`; }).join('')}
        <button type="button" data-do="out">Remove it from ${esc(p.name)}</button></div>` : '<p class="note">This place is empty in the plan.</p>'}${x.outside ? '<p class="note">For filament that cannot go through the ' + unitOf(p.bed) + '.</p>' : ''}${onlyFor(p.bed, x.no) ? `<p class="note">Only ${esc(onlyFor(p.bed, x.no))} fits in this place.</p>` : ''}
      <h3>${c ? 'Put another spool here' : 'Add a spool here'}</h3><p class="note">Counts as one more spool than you have now.</p>
      <ul class="pv-pick">${codes.map(row).join('')}</ul><p class="note" role="status">${menu.best === null ? 'Working out which one helps most…' : best.size || !codes.length ? '' : 'None of them would make this plan faster.'}</p>
      ${from.length ? `<details><summary>Move a spool here from another printer</summary><ul class="pv-pick">${from.map(o => `<li><button type="button" data-do="bring" data-p="${esc(o.q.id)}" data-c="${esc(o.c)}">${dot(o.c)}<span>${esc(label(o.c))}<small>From ${esc(o.q.name)}, ${spot(o.q, o.y.no)}</small></span></button></li>`).join('')}</ul></details>` : ''}</div>`);
  }
  const shut = () => { if (dlg.open) dlg.close(); menu = null; };

  // ---- what buttons do
  const act = {
    aim(b) { aimAt(b.dataset.g); }, steps() { opts.onSteps(); }, way(b) { const w = opts.wayOut(b.dataset.k); if (w) w[1](); }, enough() { if (now) now.take(); }, longer(b) { all['s' + b.dataset.p] = !all['s' + b.dataset.p]; draw(); },
    tick(b) { ticked([b.dataset.k], b.checked); }, ticks(b) { const p = P(b.dataset.p), f = M.files(p, input)[+b.dataset.i]; ticked(p.plates.slice(f.from, f.to).map(x => x.key), b.checked); },
    rest() { change(input); }, forget() { if (!sure) { sure = true; draw(); setTimeout(() => { sure = false; if (res) draw(); }, 5000); return; } sure = false; input = M.forget(input); past = []; before = null; if (opts.onInput) opts.onInput(input); replan(null); },
    part(b) {
      const p = P(b.dataset.p), i = +b.dataset.i; if (M.writing() === p.id + i) { M.cancel(); return; }
      if (busy === 'plan') { say('One moment: the plan is still being worked out.'); return; }
      const s = files[p.id] = sign(p); told[p.id] = ''; opts.onFile(p.id, res, input, t => { if (files[p.id] === s) { told[p.id] = t; draw(); } }, i); draw();
    },
    undo, compare() { compare = !compare; end = 0; if (compare) reference(); draw(); }, auto: automatic, goal(b) { if (b.dataset.on !== 'true') aim(); }, free: () => change(E.release(input, null, null)),
    look() { const n = copy(input); n.look = copy(base.look || {}); change(n); }, try: b => change(E.apply(input, sug[+b.dataset.i].change)), fix: b => change(E.apply(input, res.unplaced[+b.dataset.i].fix.change)),
    place: b => openMenu(b.dataset.p, +b.dataset.n), use: b => change(E.use(input, b.dataset.p, b.checked)), allow: b => change(E.release(input, b.dataset.p, b.dataset.c)),
    plate(b) { const { p, k } = b.dataset; sel[p] = sel[p] === k ? '' : k; draw(); }, all(b) { all[b.dataset.p] = !all[b.dataset.p]; draw(); }, tab(b) { tab = b.dataset.p; draw(); }, print() { draw(); root.print(); },
    file(b) { if (busy === 'plan') { ++turn; busy = ''; draw(); hints(turn); } const p = P(b.dataset.p); const s = files[p.id] = sign(p); told[p.id] = ''; draw(); if (opts.onFile) opts.onFile(p.id, res, input, t => { if (files[p.id] === s) { told[p.id] = t; draw(); } }); },
    close: shut, which(b) { menu.code = b.dataset.c; drawMenu(); },
    keep() { const m = menu; shut(); change(E.keep(input, m.p, m.n, m.code)); }, release() { const m = menu; shut(); change(E.release(input, m.p, m.code)); }, out() { const m = menu; shut(); change(E.remove(input, m.p, m.code)); },
    to(b) { const m = menu; shut(); change(E.move(input, m.p, b.dataset.p, +b.dataset.n, m.code)); }, bring(b) { const m = menu; shut(); change(E.move(input, b.dataset.p, m.p, m.n, b.dataset.c)); }, add(b) { const m = menu; shut(); change(E.add(input, m.p, m.n, b.dataset.c)); },
  };
  let sure = false;                      // asked once whether all ticks may go
  function ticked(keys, on) { M.ticks.set(keys, on); draw(); if (opts.onKnown) opts.onKnown(); }
  function click(e) {
    if (e.target === dlg) { shut(); return; }
    let b = e.target.closest('[data-do]'); const track = e.target.closest('[data-bar]');
    if (track && e.detail) {                                              // a tap beside or on a short plate: the nearest one
      const x = e.clientX, far = o => { const r = o.getBoundingClientRect(); return x < r.left ? r.left - x : x > r.right ? x - r.right : 0; };
      b = [...track.querySelectorAll('.pv-plate')].sort((p, q) => far(p) - far(q))[0];
    }
    if (b && !b.disabled && act[b.dataset.do]) act[b.dataset.do](b);
  }
  main.addEventListener('click', click); dlg.addEventListener('click', click); dlg.addEventListener('close', () => { menu = null; });
  main.addEventListener('keydown', e => {
    const b = e.target.closest('.pv-plate'), k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !k) return;
    const all = [...b.parentNode.querySelectorAll('button.pv-plate')], n = all[all.indexOf(b) + k]; if (!n) return;
    e.preventDefault(); sel[n.dataset.p] = n.dataset.k; draw(); n.focus();
  });
  // dragging a spool with a mouse: the same as Move in the menu
  const under = e => e.target.closest && e.target.closest('.pv-place');
  main.addEventListener('dragstart', e => { const b = under(e); if (!b) return; drag = { p: b.dataset.p, n: +b.dataset.n, c: here(P(b.dataset.p), +b.dataset.n).codes[0] }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', label(drag.c)); });
  main.addEventListener('dragover', e => { const b = under(e); for (const x of main.querySelectorAll('.pv-place.over')) if (x !== b) x.classList.remove('over'); if (drag && b && !(b.dataset.p === drag.p && +b.dataset.n === drag.n)) { e.preventDefault(); b.classList.add('over'); } });
  main.addEventListener('drop', e => { const b = under(e), d = drag; if (!b || !d) return; e.preventDefault(); b.classList.remove('over'); drag = null; const n = +b.dataset.n; const q = P(b.dataset.p); if (!goesIn(q, here(q, n), d.c)) { say(`${label(d.c)} does not go ${n > q.places.length || here(q, n).outside ? 'on the outside holder' : `in place ${n}`} of ${q.name}.`); return; } change(b.dataset.p === d.p ? E.keep(input, d.p, n, d.c) : E.move(input, d.p, b.dataset.p, n, d.c)); });
  main.addEventListener('dragend', () => { drag = null; for (const x of main.querySelectorAll('.pv-place.over')) x.classList.remove('over'); });
  const eye = root.ResizeObserver ? new ResizeObserver(() => { const w = main.clientWidth; if (w && Math.abs(w - width) > 8) { width = w; if (res) draw(); } }) : null;
  width = main.clientWidth || 800; if (eye) eye.observe(main);
  let paused = false;
  if (M && M.known) { res = M.known.res; for (const [k, v] of M.known.others || []) others.set(k, { res: v }); sug = M.known.sug || null; draw(); if (sug) rest(); else hints(turn); } else replan(null);

  return {
    // a new input from outside (another design, more cabinets, a spool count): nothing to compare with before
    set(next) {
      if (res) note();
      const same = JSON.stringify(next.parts) === JSON.stringify(input.parts) && next.cabinets === input.cabinets && JSON.stringify(next.sets) === JSON.stringify(input.sets);
      if (!opts.look && JSON.stringify(next.look || {}) !== JSON.stringify(input.look || {})) base.look = copy(next.look || {});
      before = same ? res : null; diff = null; if (!same) sel = {};
      if (JSON.stringify(next.parts) !== JSON.stringify(input.parts)) past = [];      // (another design: nothing to go back to)
      input = next;
      replan(same ? res : null);
    },
    undo, redraw: draw, get input() { return input; }, get result() { return res; }, get busy() { return !!busy; }, get running() { return now; },
    get known() { return res && busy !== 'plan' ? { res, sug, others: [...others].filter(([k]) => goalList().some(g => goalKey(g) === k)).map(([k, v]) => [k, v.res]) } : null; },
    destroy() { ++turn; auto = null; if (M) root.removeEventListener('beforeprint', onPaper); if (eye) eye.disconnect(); main.remove(); dlg.remove(); sheet.remove(); el.classList.remove('pv'); },
  };
}

const api = { mount, text, tasks, ready, when, span, kilos, runsOut, partsText, goesTo: from };
if (node) module.exports = api; else root.PlanView = api;
})(typeof self !== 'undefined' ? self : this);
