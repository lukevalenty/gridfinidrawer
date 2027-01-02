// THE MAP: the whole project from the front, every cabinet and drawer with its number, and what each part is called. The way from a part in the hand to its place, and back.
// The numbers and words come from where.js, the same ones that stand on the parts; here is only what the page knows about its projects.
//   Where.at(cab, k)          the place of drawer k (0 = the lowest, -1: the cabinet itself) of a cabinet as printed.js writes it ('<id>#1'): { cab, drawer }, or null
//   Where.cabName(id)         'Cabinet 2, Colored Pencils'      Where.drawerName(id, k)  'Drawer 2-3, Socks'      Where.key()  '2-3 = cabinet 2, drawer 3'
//   PlaceMap.plan()           { w, h, cabs: [{ id, no, name, title, x, y, w, h, drawers: [{ k, no, name, x, y, w, h, color }] }] } in mm, seen from the front
//   PlaceMap.draw(p, x, y, w, h, o)    draws it with a painter of the instructions (screen or paper). o: { pick: { id, k }, own: only this cabinet }. Returns where everything is
//   PlaceMap.parts(id, k)     what belongs there: [{ name, qty, words: [lines on the part] or null, also: [other places it fits], done, says }]
//   PlaceMap.open(pick)       the page for it: tap a cabinet or a drawer and see its parts, or type what stands on a part
(function (root) {
'use strict';
const W = root.Where, P = () => root.Project, G = root.gfd, own = id => P().isOwn(P().item(id).state);
const list = id => own(id) ? [] : Drawers.list(P().facts(id).get);
const many = () => P().cabs().length > 1;
W.at = (cab, k) => {
  const [id, n] = String(cab || '').split('#'), i = P() && P().now ? P().item(id) : null; if (!i || P().isOwn(i.state)) return null; const copies = !many() && !PrintPlan.kit.J ? PrintPlan.kit.cabinets() : 1;
  // (a cabinet with one drawer, all alone: nothing to mix up)
  return !many() && copies < 2 && list(id).length < 2 ? null : { cab: copies > 1 ? +n || 1 : i.no, drawer: k >= 0 && k < list(id).length ? Drawers.no(k, list(id).length) : 0 };
};
W.no = (id, k = -1) => W.text(W.at(`${id}#1`, k));
W.cabName = id => { const i = P().item(id); if (!i) return ''; return P().isOwn(i.state) ? P().call(id) : [`Cabinet ${W.no(id)}`.trim(), i.name].filter(Boolean).join(', '); };
W.drawerName = (id, k) => { const d = list(id)[k]; return [`Drawer ${W.no(id, k)}`.trim(), d && d.text].filter(Boolean).join(', '); };
// what a number means, said once, with one that is there
W.key = () => { const l = P().cabs(), id = l.slice(1).find(x => list(x).length > 1) || l.find(x => list(x).length > 1) || l[0], p = id && W.at(`${id}#1`, Math.max(0, list(id).length - 3)); return p ? `${W.text(p)} = ${W.long(p)}` : ''; };

// ---------------------------------------------------------------- where everything is, seen from the front
const GAP = 34, HEAD = 40;      // mm between columns; over each cabinet for its name (more where the picture is small)
function plan(only, HEAD1 = HEAD) {
  const cabs = [], cols = only ? [[only]] : P().now.cols; let x = 0, top = 0;
  for (const c of cols) { let y = 0, wide = 0; for (const id of c) {
    const f = P().facts(id), L = Drawers.list(f.get), [w, , h] = Rules.outside(n => n === 'carry_handle' ? false : f.get(n)), st = f.st, i = P().item(id), t = 8, H = Drawers.pitches(f.get, L), sum = H.reduce((a, b) => a + b, 0), color = (k, q) => Filaments.get(Paint.filament(st.paint, k, q, st.bed)).hex, low = 12; let z = y + low; const room = h - low - t - 2;
    const drawers = L.map((d, k) => { const q = H[k] / sum * room, o = { k, no: W.no(id, k), name: d.text, x: x + t, y: z, w: w - 2 * t, h: q - 2, color: color(Paint.front(k), 'body') }; z += q; return o; });
    cabs.push({ id, no: i.no, name: i.name, title: W.no(id), x, y, w, h, drawers, color: color('cabinet_side_left', 'body') }); y += h + HEAD1; wide = Math.max(wide, w);
  } x += wide + GAP; top = Math.max(top, y); }
  return { w: Math.max(1, x - GAP), h: top, cabs };
}
// black or white, whatever can be read on it
const ink = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return 0.3 * r + 0.59 * g + 0.11 * b > 140 ? '#16181c' : '#ffffff'; };
const mix = (hex, a) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a) + 255 * a).toString(16).padStart(2, '0')).join('');      // paler by a
const cut = (p, t, s, w) => { if (p.measure(t, s, true) <= w) return t; const c = [...t]; while (c.length > 1 && p.measure(c.join('') + '…', s, true) > w) c.pop(); return c.length > 1 ? c.join('').trim() + '…' : ''; };
function draw(p, X, Y, w, h, o = {}) {
  let M = plan(o.own), s = Math.min(w / M.w, h / M.h, o.most || 9), H1 = HEAD; for (let i = 0; i < 3 && H1 * s < 24; i++) { H1 = 24 / s; M = plan(o.own, H1); s = Math.min(w / M.w, h / M.h, o.most || 9); }
  const ox = X + (w - M.w * s) / 2, oy = Y + h - (h - M.h * s) / 2, out = [], px = v => ox + v * s, py = v => oy - v * s, big = Math.max(8.5, Math.min(17, (H1 * s - 6) / 1.95)), pale = (id, k) => o.pick && !(o.pick.id === id && (!(o.pick.k >= 0) || o.pick.k === k)) ? 0.68 : 0;
  for (const c of M.cabs) {
    const r = [px(c.x), py(c.y + c.h), c.w * s, c.h * s]; out.push({ id: c.id, k: -1, r, c });
    p.rect(...r, { r: 3, fill: '#eceae4', stroke: '#16181c', lw: 1.4 });
    if (c.title) { const q = big * 0.95; p.circle(r[0] + q, r[1] - q - 3, q, { fill: '#16181c' }); p.text(c.title, r[0] + q, r[1] - q - 3 + big * 0.42, { size: big * 1.15, bold: true, align: 'center', color: '#ffffff' }); if (c.name) p.text(cut(p, c.name, big * 0.9, r[2] - 2 * q - 8), r[0] + 2 * q + 6, r[1] - q - 3 + big * 0.32, { size: big * 0.9, bold: true }); }
    for (const d of c.drawers) {
      const q = [px(d.x), py(d.y + d.h), d.w * s, d.h * s], z = Math.max(6, Math.min(q[3] * 0.72, 22, q[2] * 0.16)), col = mix(d.color, pale(c.id, d.k)), f = ink(col); out.push({ id: c.id, k: d.k, r: q, c, d });
      p.rect(...q, { r: 2, fill: col, stroke: '#16181c', lw: 0.8 }); if (!d.no && !d.name) continue;
      const n = d.no, base = q[1] + q[3] / 2 + z * 0.36, t = Math.min(z * 0.72, 14), left = q[0] + Math.min(8, q[2] * 0.06); if (n) p.text(n, left, base, { size: z, bold: true, color: f }); const a = left + (n ? p.measure(n, z, true) + Math.min(8, z * 0.5) : 0);
      if (d.name && t >= 5.5) p.text(cut(p, d.name, t, q[0] + q[2] - a - 4), a, q[1] + q[3] / 2 + t * 0.36, { size: t, bold: true, color: f });
    }
  }
  // the one that is meant stands out: the others are pale, and it gets a frame in black and white, so it also shows on paper and on every color
  if (o.pick) { const m = out.find(x => x.id === o.pick.id && x.k === (o.pick.k >= 0 ? o.pick.k : -1)); if (m) { const [a, b, c, d] = m.r; p.rect(a - 2, b - 2, c + 4, d + 4, { r: 4, stroke: '#ffffff', lw: 5 }); p.rect(a - 2, b - 2, c + 4, d + 4, { r: 4, stroke: '#16181c', lw: 3 }); } }
  return { s, spots: out, map: M };
}

// ---------------------------------------------------------------- the parts of one place, with exactly the words that are on them
const setOf = id => { const f = P().facts(id), bed = PrintPlan.kit.bedFor ? (PrintPlan.beds.length ? PrintPlan.kit.bedFor({ ...f.st }) : f.st.bed) : f.st.bed, st = { ...f.st, bed }, v = PrintPlan.kit.valuesOf(st, {}); if (many()) v.floor_base = P().spot(id) && P().spot(id)[1] === 0 ? P().base() || 'none' : 'none'; return { st, v, plan: Plater.partsPlan(v, { paint: st.paint, bed, joiningKeys: !many() && G.joined() }) }; };
const said = (e, p, v) => { return !W.worded(e.part) ? null : v.assembly_marks ? [W.named(p, W.bare(e.name))] : []; };
function parts(id, k, X = setOf(id)) {
  const cab = `${id}#1`, L = list(id), rec = Printed.now.plates.filter(x => x.state === 'printed' || x.state === 'failed').flatMap(x => x.parts).filter(q => q.cab === cab && q.drawer === k && Printed.goodOf(q) > 0), out = [];
  for (const e of X.plan) {
    const set = /^(handles|labels)/.test(e.part) && (e.one ?? e.label) === undefined, mine = e.ks ? k >= 0 && e.ks.includes(k) : set ? k >= 0 && (/^h/.test(e.part) ? Drawers.grip(L[k]) === 'apart' : !L[k].mute) : (e.one ?? e.label) !== undefined ? (e.one ?? e.label) === k : k < 0;      // (set: one print with a piece for every drawer)
    if (!mine) continue; const p = W.at(cab, k), had = rec.filter(q => q.part === e.part), here = W.text(p);
    out.push({ part: e.part, name: W.bare(e.name), qty: e.ks ? e.per ? e.per[k] : 1 : set ? 1 : e.qty, words: said(e, p, X.v), also: (e.ks || []).filter(q => q !== k).sort((a, b) => b - a).map(q => W.no(id, q) || String(Drawers.no(q, L.length))), done: had.reduce((a, q) => a + Printed.goodOf(q), 0), says: [...new Set(had.map(q => q.said).filter(t => t && t !== here))] });
  }
  return out;
}

// ---------------------------------------------------------------- opened up: every big part where it sits, with its words. A drawer from above, its front toward the reader; the cabinet from the front
// where: part -> [x, y, w, h] of the picture
const SEEN = { drawer: { drawer_back: [0.27, 0, 0.46, 0.17], drawer_floor: [0.27, 0.22, 0.46, 0.5], drawer_side_left: [0.135, 0.22, 0.115, 0.5], drawer_side_right: [0.75, 0.22, 0.115, 0.5], drawer_face: [0.12, 0.77, 0.76, 0.2], slider_left: [0, 0.22, 0.115, 0.5], slider_right: [0.885, 0.22, 0.115, 0.5] },
  cabinet: { lock_cover: [0.1, 0, 0.25, 0.12], lock_bar: [0.375, 0, 0.25, 0.12], lock_portal: [0.65, 0, 0.25, 0.12], cabinet_top: [0.06, 0.16, 0.88, 0.13], cabinet_side_left: [0, 0.32, 0.17, 0.48], cabinet_side_right: [0.83, 0.32, 0.17, 0.48], cabinet_back: [0.2, 0.32, 0.6, 0.48], cabinet_bottom: [0.06, 0.83, 0.88, 0.15] } };
const LIKE = { cover_floor: 'drawer_floor', cover_side_left: 'drawer_side_left', cover_side_right: 'drawer_side_right', cover_front: 'drawer_face' }, seat = e => LIKE[e.part] || e.part;
// words in a box: as large as they fit, in as many lines as it takes; upright where the box is narrow
function words1(p, l, [x, y, w, h], most) {
  for (let s = most; s >= 6; s -= 0.5) { const rows = []; l.forEach((t, i) => { const z = i ? s * 0.86 : s; let c = ''; for (const q of i ? t.split(/(?<=,) /) : t.split(' ')) { const n = c ? c + ' ' + q : q; if (c && p.measure(n, z, true) > w) { rows.push([c, z, i]); c = q; } else c = n; } rows.push([c, z, i]); });
    const high = rows.reduce((a, r) => a + r[1] * 1.22, 0); if (s > 6 && (high > h || rows.some(r => p.measure(r[0], r[1], true) > w))) continue; let b = y + (h - high) / 2; for (const [t, z, i] of rows) { b += z * 1.22; p.text(t, x + w / 2, b - z * 0.3, { size: z, bold: true, align: 'center', color: i ? '#3b3f47' : '#16181c' }); } return; }
}
// returns the parts that have no place in it
function explode(p, X, Y, w, h, l, most = 14) {
  const at = SEEN[l.some(e => /^cabinet_/.test(e.part)) ? 'cabinet' : 'drawer'], big = l.filter(e => at[seat(e)] && !(e.part === 'drawer_floor' && !l.some(q => /_(side_left|back)$/.test(q.part)))); if (big.length < 3) return null;
  for (const e of big) { const [a, b, c, d] = at[seat(e)], up = at === SEEN.cabinet && !l.some(q => /^lock_/.test(q.part)) ? 0.16 : 0, r = [X + a * w, Y + (b - up) / (1 - up) * h, c * w, d / (1 - up) * h]; p.rect(...r, { r: 3, fill: e.done >= e.qty ? '#dfeadd' : '#eceae4', stroke: '#16181c', lw: 1 }); words1(p, e.words && e.words.length ? e.words : [e.name], [r[0] + 3, r[1] + 2, r[2] - 6, r[3] - 4], most); }
  return l.filter(e => !big.includes(e));
}

// ---------------------------------------------------------------- the page
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const box = make('dialog'); box.id = 'placemap'; box.setAttribute('aria-labelledby', 'pm-title'); document.body.append(box);
box.innerHTML = '<div class="pm-head"><h2 id="pm-title">Where each part goes</h2><button type="button" class="pm-x" aria-label="Close">✕</button></div><div class="pm-body"><div class="pm-left"><p class="pm-key"></p><div class="pm-pic"><canvas role="img"></canvas><div class="pm-spots"></div></div></div><div class="pm-right"><label class="pm-find">Which number is on your part?<input type="search" autocomplete="off" placeholder="2-3"></label><div class="pm-list" aria-live="polite"></div></div></div>';
const canvas = box.querySelector('canvas'), spots = box.querySelector('.pm-spots'), side = box.querySelector('.pm-list'), find = box.querySelector('input'); let pick = null;
box.querySelector('.pm-x').addEventListener('click', () => box.close());
const words = l => { const t = make('span', 'pm-words'); l.forEach((x, i) => t.append(make(i ? 'small' : 'b', '', x))); return t; };
function paint(c, o) { const r = c.parentElement.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.floor(r.width), h = Math.floor(r.height); if (!w || !h) return null; c.width = w * d; c.height = h * d; c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.scale(d, d); return draw(InstructionsDraw.canvasPainter(g), 5, 4, w - 10, h - 10, o); }
function show() {
  const q = paint(canvas, { pick }); if (!q) return; canvas.setAttribute('aria-label', 'The cabinets from the front, with their numbers');
  const had = document.activeElement && spots.contains(document.activeElement) ? document.activeElement.dataset.key : ''; spots.replaceChildren(...q.spots.map(({ id, k, r, c, d }) => { const b = make('button'); b.type = 'button'; b.dataset.key = `${id}:${k}`; const up = k < 0 && c.title ? 26 : 0; Object.assign(b.style, { left: r[0] + 'px', top: r[1] - up + 'px', width: r[2] + 'px', height: r[3] + up + 'px' });
    b.setAttribute('aria-label', k < 0 ? W.cabName(id) : W.drawerName(id, k)); b.setAttribute('aria-pressed', String(!!pick && pick.id === id && pick.k === k)); b.addEventListener('click', () => { find.value = ''; go({ id, k }); }); return b; }));
  if (had) { const b = spots.querySelector(`[data-key="${CSS.escape(had)}"]`); if (b) b.focus({ preventScroll: true }); }
  rows();
}
function rows() {
  const kids = []; if (!pick) { side.replaceChildren(make('p', 'note', many() ? 'Tap a cabinet or a drawer to see its parts.' : 'Tap a drawer, or the cabinet around it, to see its parts.')); return; }
  const L = list(pick.id), k = pick.k, l = parts(pick.id, k), t = make('h3', '', k < 0 ? W.cabName(pick.id) : W.drawerName(pick.id, k)); { const h = make('div', 'pm-top'), b = make('button', 'pm-all', many() ? 'All cabinets' : 'The whole cabinet'); b.type = 'button'; b.addEventListener('click', () => { find.value = ''; pick = null; show(); box.querySelector('.pm-body').scrollTop = 0; }); h.append(t, b); kids.push(h); }
  const blank = !l.some(e => e.words && e.words.length), ul = make('ul'), c = make('canvas'), r = Math.max(260, side.clientWidth), d = Math.min(2, devicePixelRatio || 1), high = r * (k < 0 ? 0.86 : 0.8), g = c.getContext('2d'); Object.assign(c, { width: r * d, height: high * d }); c.style.cssText = `width:${r}px`; c.className = 'pm-open'; g.scale(d, d); g.fillStyle = '#fff'; g.fillRect(0, 0, r, high);
  const rest = explode(InstructionsDraw.canvasPainter(g), 6, 8, r - 12, high - 16, l, 14); if (rest) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${k < 0 ? 'The cabinet from the front' : 'The drawer from above, its front at the bottom'}, opened up: ${l.filter(e => !rest.includes(e)).map(e => (e.words && e.words.length ? e.words : [e.name]).join(', ')).join('; ')}`); kids.push(c); }
  // (what fits elsewhere too is said once, if it is the same for all)
  { const t = k < 0 ? '' : W.no(pick.id, k); for (const [now, to] of t ? olds(t) : []) { const q = make('p', 'note', to ? `Parts printed earlier with ${t} on them belong to drawer ${now} now. ` : `Parts printed earlier with ${t} on them belong to a drawer that is gone.`); if (to) { const b = make('button', 'linkish', `Show ${now}`); b.type = 'button'; b.addEventListener('click', () => go(to)); q.append(b); } kids.push(q); } }
  const drawers = a => `drawer${a.length > 1 ? 's' : ''} ${a.length > 1 ? `${a.slice(0, -1).join(', ')} and ` : ''}${a[a.length - 1]}`, sets = new Map(); for (const e of l) if (e.also.length) { const q = e.also.join(); if (!sets.has(q)) sets.set(q, []); sets.get(q).push(e); }
  if (sets.size) kids.push(make('p', 'note', [...sets.values()].sort((a, b) => b.length - a.length).map(q => `${q.length === l.length ? 'All of these are' : q.length > 2 ? `${q.length} of these are` : `${q.map(e => e.name).join(' and ')} ${q.length > 1 ? 'are' : 'is'}`} the same in ${drawers(q[0].also)}.`).join(' ') + ' Mixed up, they still fit.')); const old = l.filter(e => e.says.length);
  if (old.length && rest) kids.push(make('p', 'note', `Printed before the numbers changed, so ${old.length > 1 ? 'some parts have' : `the ${old[0].name} has`} ${[...new Set(old.flatMap(e => e.says))].join(' or ')} on ${old.length > 1 ? 'them' : 'it'}. ${old.length > 1 ? 'They belong' : 'It belongs'} here.`));
  for (const e of rest || l) {
    const li = make('li'), a = make('div', 'pm-what'); if (e.words && e.words.length) a.append(words(e.words)); else a.append(make('span', 'pm-plain', e.name)); if (e.qty > 1) a.append(make('span', 'pm-n', `×${e.qty}`)); li.append(a);
    const n = []; if (e.words === null) n.push(/^labels/.test(e.part) && !(L[k] && L[k].text) ? 'Blank, so any of the blank ones will do.' : small(e.part)); if (e.says.length && !rest) n.push(`The printed one still has ${e.says.join(' or ')} on it. It is the right one.`); if (e.done >= e.qty) li.append(make('span', 'pm-done', 'printed')); if (n.length) li.append(make('small', 'pm-more', n.join(' '))); ul.append(li);
  }
  kids.push(ul); if (blank && l.length) kids.push(make('p', 'note', 'The names on the parts are switched off, so there are no numbers either.')); side.replaceChildren(...kids);
}
// what is too small for words, or would show them
const small = part => /^(front|cover)_pin_/.test(part) ? 'On it stands LEFT or RIGHT and the height of its front, no number: it fits every front of that height.' : part === 'cover_latch' ? 'Too small for a name or a number. They are all the same: two for each cover.' : part === 'front_pin' ? 'Too small for a name or a number. Two for each DRAWER FRONT, one in either end. Left and right are the same part.' : /^bin/.test(part) ? 'Without a number, so it can move to any drawer.' : /^labels/.test(part) ? 'The word on it tells you which drawer.' : /^(handles|cover_handle|carry_handle)/.test(part) ? 'Without a number, because you would see it.' : 'Too small for a number.';
function go(p) { pick = p; show(); if (matchMedia('(max-width: 760px)').matches && pick) side.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
// printed parts that have this number on them although their drawer has another one now: [where they belong, 'gone' for a drawer that is no more]
const olds = t => { const o = new Map(); for (const x of Printed.now.plates) if (x.state !== 'planned') for (const p of x.parts) if (p.said === t) { const id = String(p.cab).replace(/#\d+$/, ''), now = typeof p.drawer === 'number' && ids().includes(id) ? W.text(W.at(p.cab, p.drawer)) : 'gone'; if (now !== t) o.set(now, now === 'gone' ? null : { id, k: p.drawer }); } return [...o]; }, ids = () => P().cabs();
// from what is on a part to its place: '2-3', '2.3', '2 3', '2-3 drawer left', 'cabinet 2 drawer 3', 'drawer 3', '2', or a name that somebody gave
function look(t) {
  t = t.toLowerCase().trim(); if (!t) return null; const ids = P().cabs(), by = no => ids.find(i => (W.at(`${i}#1`, -1) || { cab: P().item(i).no }).cab === no), here = pick && ids.includes(pick.id) ? pick.id : ids[0], at = (id, n) => !id ? null : n === 0 ? { id, k: -1 } : n <= list(id).length ? { id, k: list(id).length - n } : null;
  const c = /cab[a-z]*\D{0,3}(\d+)/.exec(t), d = /dr[a-z]*\D{0,3}(\d+)/.exec(t); if (c || d) return at(c ? by(+c[1]) : here, d ? +d[1] : 0);
  const two = /^(\d+)\s*[-–—.,/ ]\s*(\d+)(?!\s*x)/.exec(t), one = /^(\d+)(?=\D|$)/.exec(t); if (two) return at(by(+two[1]), +two[2]); if (one) return at(by(+one[1]), 0);
  for (const id of ids) { if (P().item(id).name && P().item(id).name.toLowerCase().includes(t)) return { id, k: -1 }; const k = list(id).findIndex(x => x.text && x.text.toLowerCase().includes(t)); if (k >= 0) return { id, k }; } return null;
}
find.addEventListener('input', () => { const n = (/^\s*(\d+)\s*[-–—.,/ ]\s*(\d+)/.exec(find.value) || []).slice(1).join('-'), p = look(find.value) || (olds(n).find(x => x[1]) || [])[1]; if (p) { pick = p; show(); } else if (find.value.trim()) { pick = null; show(); side.replaceChildren(make('p', 'note', 'There is no such place in this project.')); } });
function open(p) { pick = p || null; find.value = ''; find.placeholder = W.key().split(' =')[0]; box.querySelector('.pm-find').hidden = !W.key(); box.querySelector('.pm-key').textContent = W.key(); if (!box.open) box.showModal(); show(); }
addEventListener('resize', () => { if (box.open) show(); });
const can = () => !!P() && !!P().now && P().cabs().length > 0;
// how the numbers are read, without words: what is written on a part, an arrow, and the drawer it means. eg: that drawer, { id, k } (the second from above of the first cabinet with two or more)
const example = l => l.flatMap(id => list(id).map((_, k) => ({ id, k })).reverse().slice(1, 2)).find(q => W.no(q.id, q.k)) || null;
function legend(l = ids()) {
  const eg = example(l), s = make('span', 'pm-legend'); if (!eg) return s; const say = make('span', 'sr', `The number on a part tells its place: ${W.key()}. `), chip = make('b', '', `${W.no(eg.id, eg.k)} DRAWER LEFT`), c = make('canvas'), box1 = make('i'); chip.setAttribute('aria-hidden', 'true'); box1.setAttribute('aria-hidden', 'true'); box1.append(c); s.append(say, chip, box1); requestAnimationFrame(() => { if (c.isConnected && ids().includes(eg.id)) paint(c, { pick: eg, own: eg.id }); }); return s;
}
root.PlaceMap = { example, legend, plan, draw, explode, parts, setOf, open, look, can, paint, get pick() { return pick; } };
})(window);
