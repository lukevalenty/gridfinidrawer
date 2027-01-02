// The instructions: the viewer. It is the page Instructions of a project (howpage.js says what it is about, and where it stands). One step on a screen, Back and Next, a short looping movement, free turning; the PDF is made from here too.
//   InstructionsView.open()   builds the pictures of the design on the page and shows them
//   InstructionsView.together()   the same for how the cabinets of a project go together (instructions_together.js)
//   InstructionsView.repair(id, k)   "Something broke?": what can break, and the steps for it (repair.js). id, k: go straight to this part (of this drawer)
//   InstructionsView.open({ design(), title, file, link })   the same for a part of a design, or another one: design() gives what Instructions.design or .only gives (stepplan.js)
(function (root) {
'use strict';
const G = root.gfd, I = root.Instructions, DR = root.InstructionsDraw, $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const still = matchMedia('(prefers-reduced-motion: reduce)'), coarse = matchMedia('(pointer: coarse)');
const box = document.createElement('section'); box.id = 'howto'; box.hidden = true; box.setAttribute('aria-labelledby', 'ht-title');
// open: it is on the screen. It tells when it closes, as a window does
let isOpen = false; Object.defineProperty(box, 'open', { get: () => isOpen }); const showBox = () => { isOpen = true; box.hidden = false; }; box.close = () => { if (!isOpen) return; isOpen = false; box.hidden = true; box.dispatchEvent(new Event('close', { bubbles: true })); };
box.innerHTML = `<div class="ht-head"><button type="button" class="wayback" id="ht-up" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span></span></button><h2 id="ht-title" tabindex="-1"></h2><button type="button" id="ht-pdf">On paper</button></div>
<p id="ht-told" role="status" hidden></p>
<div class="ht-body"><div id="ht-wait" role="status"><p id="ht-say"></p><progress id="ht-bar" max="1" value="0" aria-label="Progress"></progress><button type="button" id="ht-again" hidden>Try again</button><button type="button" id="ht-report" data-report="instructions" hidden>Report this problem</button></div>
<div id="ht-parts" tabindex="0" hidden></div><div id="ht-stage" hidden><canvas id="ht-canvas" role="img"></canvas></div>
<div id="ht-paper" hidden><p id="ht-psay" role="status"></p><div class="ht-papers"><button type="button" data-paper="a4">A4</button><button type="button" data-paper="letter">US Letter</button></div><progress id="ht-pbar" max="1" value="0" aria-label="Progress" hidden></progress><button type="button" id="ht-pclose">Back</button></div></div>
<p id="ht-tip" hidden></p><div class="ht-foot"><button type="button" id="ht-back">Back</button><div id="ht-dots" aria-hidden="true"></div><button type="button" class="primary" id="ht-next">Next</button></div><p class="sr" id="ht-live" aria-live="polite"></p>`;
document.body.append(box);

let d, kit, plan, pic, at = 0, run = 0, frame = 0, L = null, base = null, view = null, home = null, t0 = 0, moving = false, slow = 0, lastFrame = 0, stamps = null, making = false;
const canvas = $('ht-canvas'), g = canvas.getContext('2d'), screens = () => 1 + plan.steps.length, step = () => plan.steps[at - 1];

// where somebody was when this was closed: [{ id: of the cabinet, code: of its design, step, at }], the last one first. A link on paper has no id that stays, so its design counts too
const STEPS = 'gfd-howto-at'; let back1 = 0; const recall = () => { try { const l = JSON.parse(localStorage.getItem(STEPS) || '[]'); return Array.isArray(l) ? l.filter(x => x && typeof x === 'object') : []; } catch (_) { return []; } }, me = () => ({ id: root.Project && Project.now ? Project.now.active : '', code: root.PrintPlan.kit.hash(root.ShareCode.same(G.design.forLink({ ...G.state, name: '' }, ''))) });
const isMe = m => x => x.id === m.id || x.code === m.code;
function note() { if (how || !plan) return; const m = me(), l = recall().filter(x => !isMe(m)(x)); if (at > 1 && at < screens() - 1) l.unshift({ ...m, step: plan.steps[at - 1].id, at }); else if (!at) return; G.store(STEPS, JSON.stringify(l.slice(0, 20))); }
function stopped() { if (how) return 0; const m = me(), l = recall(), x = l.find(x => x.id === m.id) || l.find(isMe(m)); if (!x) return 0; const n = plan.steps.findIndex(s => s.id === x.step); return n > 0 && n + 1 < screens() - 1 ? n + 1 : 0; }
const upTo = () => { const t = root.HowPage.above(how, !!(how && how.repair)), b = $('ht-up'); b.hidden = !t; if (t) { b.querySelector('span').textContent = t; b.setAttribute('aria-label', `Back to ${t}`); } };
let fix = null, how = null;                        // what open() was asked to show; null: the design on the page
async function open(what) {
  if (what !== 'again') how = what && what.design ? what : null;
  root.HowPage.show(); showBox(); upTo(); root.LinkModel.load();
  const mine = ++run; clean(); box.classList.remove('papers', 'words'); $('ht-title').textContent = how ? how.title : others().length > 1 ? Project.call(Project.now.active) : G.state.name || (G.value('only_bins') ? 'Where the bins go' : 'The cabinet');
  for (const id of ['ht-parts', 'ht-stage', 'ht-paper', 'ht-again', 'ht-report']) $(id).hidden = true; $('ht-wait').hidden = $('ht-bar').hidden = false; box.classList.add('waiting');
  $('ht-say').textContent = 'Drawing the instructions for your design…'; $('ht-bar').value = 0;
  try {
    await new Promise(r => setTimeout(r, 30));
    while (G.engine === 'loading') { await new Promise(r => setTimeout(r, 100)); if (mine !== run || !box.open) return; }      // (a link can get here before the page has loaded everything)
    const say = (n, all) => { if (mine === run) $('ht-bar').value = n / all; }; let r;
    if (how && how.make) r = await how.make(say); else { r = { d: how ? how.design() : I.design(asItStands()) }; r.kit = await I.build(r.d, say); }
    if (mine !== run || !box.open) return;
    ({ d, kit } = r); plan = r.plan || I.steps(d, kit); at = 0; back1 = stopped(); fix = how && how.repair ? { list: root.Repair.list(d, kit), cur: null, full: plan } : null; if (fix && how.start) choose(...how.start, true); if (G.no3d) { if (fix) fixWords(); else inWords(); return; } pic = new DR.Pictures(d, kit); dots(); if (fix) fixScreen(); else partsScreen(); box.classList.remove('waiting'); $('ht-wait').hidden = true; show(0);
  } catch (e) {
    if (mine !== run) return; console.error(e);
    const net = Engine.lost(e); $('ht-say').textContent = net ? 'This needs the internet. Try again when you are online.' : 'The instructions could not be drawn. Look under Design whether the picture of your cabinet is there, and try again.'; $('ht-bar').hidden = true; $('ht-again').hidden = false; $('ht-report').hidden = net;
  }
}
function clean() { cancelAnimationFrame(frame); frame = 0; if (pic) pic.dispose(); pic = kit = plan = base = fix = null; stamps = null; }
box.addEventListener('close', () => { if (box.open) return; run++; making = false; clean(); if (coarse.matches) I.forget(); });      // (closed and at once opened for another step: this comes late, and that one is not to stop)

// a browser that cannot draw in 3D: every step in words, on one page
function inWords() {
  const el = $('ht-parts'), add = (tag, text, to = el) => { const e = document.createElement(tag); e.textContent = text; to.append(e); return e; }, list = ps => ps.map(p => `${p.n} × ${p.name}${p.more ? ` (${p.more})` : ''}`).join(', ');
  el.textContent = ''; add('p', 'This browser cannot draw the pictures, so here are the steps in words. Open this page in another browser to see them.');
  add('h3', 'You need'); add('p', list(plan.inventory) + '.' + (plan.tools ? '' : ' No tools needed.')); add('h3', 'Steps'); const ol = add('ol', '');
  for (const s of plan.steps) add('li', `${s.title}.${s.times ? ` Do this ${s.times} times.` : ''}${s.parts.length ? ` Parts: ${list(s.parts)}.` : ''}`, ol);

  const x = root.Experimental.text(); if (x) { const p = add('p', `${x.lead} ${x.names.join('; ')}. ${x.tail}`); p.className = 'ht-xp'; el.prepend(p); }
  which(el); box.classList.remove('waiting'); box.classList.add('words'); $('ht-wait').hidden = true; el.hidden = false; el.scrollTop = 0;
}

// ---------------------------------------------------------------- "Something broke?": first what, then the way to it
// (the page's own design, as open() has it. Every path is made of the same pieces, so the pictures are there at once)
const repair = (...start) => open({ repair: true, title: 'Something broke?', file: 'repair', design: () => I.design(asItStands()), start: start.length ? start : null });
const asked = () => !!(fix && !fix.cur);
function choose(id, k, quiet) { fix.cur = { id, k }; plan = root.Repair.path(d, kit, id, k); at = 0; back1 = 0; stamps = null; if (quiet) return; if (G.no3d) { fixWords(); return; } fixScreen(); show(0); }
function ask() { fix.cur = null; plan = fix.full; at = 0; if (G.no3d) { fixWords(); return; } fixScreen(); show(0); }
const el1 = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; return e; }, drawerName = k => d.n < 2 ? 'the drawer' : `${root.Where && root.Project && Project.now ? root.Where.drawerName(Project.now.active, k) : `Drawer ${d.n - k}`}${d.words[k] && !(root.Where && root.Project && Project.now) ? ` “${d.words[k]}”` : ''}`;
function printButton(cls) { if (!root.Repair.canPrint() || !plan.part) return null; const b = el1('button', plan.inventory.length > 1 ? 'Print these parts' : 'Print this part', cls); b.addEventListener('click', () => { const { part, all } = plan; root.Repair.print(part, all); }); return b; }
function fixScreen() {
  const el = $('ht-parts'), dpr = Math.min(2, devicePixelRatio || 1); el.textContent = '';
  if (!fix.cur) {
    const st = DR.stamper(pic, dpr, 0.9), cs = el1('div', undefined, 'fx-cases'); el.append(el1('h3', 'What broke?'));
    for (const c of fix.list.cases) { const b = el1('button', c.title); b.addEventListener('click', () => choose(c.id)); cs.append(b); } el.append(cs);
    for (const g of fix.list.groups) { const ul = el1('ul', undefined, 'fx-tiles'); for (const t of g.tiles) { const li = el1('li'), b = el1('button'), c = st({ show: t.show }, 128, 84); c.style.width = '128px'; c.style.height = '84px'; c.setAttribute('aria-hidden', 'true'); b.append(c, el1('span', t.name)); if (t.more) b.append(el1('small', t.more)); b.dataset.part = t.id; b.addEventListener('click', () => choose(t.id)); li.append(b); ul.append(li); } el.append(el1('h4', g.title), ul); }
    which(el); return;
  }
  const back = fix.cur, h = el1('h3', plan.title); el.append(h);
  if (plan.inventory.length) { const st = DR.stamper(pic, dpr, 0.9), ul = el1('ul', undefined, 'fx-new'); for (const q of plan.inventory) { const li = el1('li'), c = st(q, 168, 110); c.style.width = '168px'; c.style.height = '110px'; c.setAttribute('aria-hidden', 'true'); li.append(c, el1('span', q.name)); ul.append(li); } el.append(ul); }
  if (plan.ks.length > 1) { const p = el1('p', undefined, 'ht-which'), l = el1('label', 'Which drawer?'), s = el1('select'); l.htmlFor = s.id = 'fx-drawer'; s.append(...plan.ks.map(k => new Option(drawerName(k), k))); s.value = plan.k; s.addEventListener('change', () => choose(back.id, +s.value)); p.append(l, s); el.append(p); }
  if (plan.say) el.append(el1('p', plan.say + '.', 'fx-say fx-first'));
  el.append(el1('p', `${plan.steps.length} ${plan.steps.length === 1 ? 'step' : 'steps'}. ${plan.tools ? `One of them needs ${/pliers/i.test(plan.steps.map(s => s.title).join()) ? 'pliers' : 'a small screwdriver'}.` : 'No tools needed.'}`, 'fx-say')); const b = printButton('fx-print'); if (b) el.append(b);
}
// the same in words, where nothing can be drawn
function fixWords() {
  const el = $('ht-parts'); el.textContent = ''; const list = (title, l) => { el.append(el1('h3', title)); for (const t of l) { const p = el1('p'), b = el1('button', t.name ? `${t.name}${t.more ? ` (${t.more})` : ''}` : t.title); b.addEventListener('click', () => choose(t.id)); p.append(b); el.append(p); } };
  if (!fix.cur) { list('What broke?', fix.list.cases); for (const g of fix.list.groups) list(g.title, g.tiles); }
  else { const b = el1('button', 'Back to the list'), ol = el1('ol'), p = printButton(); b.addEventListener('click', ask); el.append(b, el1('h3', plan.title)); if (plan.say) el.append(el1('p', plan.say + '.')); for (const s of plan.steps) ol.append(el1('li', `${s.title}.${s.times ? ` Do this ${s.times} times.` : ''}`)); el.append(ol); if (p) el.append(p); }
  box.classList.remove('waiting'); box.classList.add('words'); $('ht-wait').hidden = true; el.hidden = false; el.scrollTop = 0;
}

// several cabinets: each has its own steps, and so has putting them together. Drawers one has already are in the list too
const others = () => root.Project && Project.now ? [...Project.now.cols.flat(), ...Project.now.own] : [], T = root.InstructionsTogether;
const which = () => {};      // (which cabinet: the list beside it)
const together = () => !T.can() ? open() : open({ all: true, title: 'Put the cabinets together', file: 'together', get link() { return T.link(); }, design: () => null, make: T.make });
// a cabinet of a project as it goes to its place: without a floor base (that is under the whole row) and without keys to a neighbor. Both are in the steps for all of them
function asItStands() {
  if (!root.Project || !Project.now || Project.cabs().length < 2 || G.value('only_bins')) return G; const { floor_base, ...params } = G.state.params, st = { ...G.state, join: false, params };
  return I.other(st, { ...G.paramValues(), floor_base: 'none' });
}

// ---------------------------------------------------------------- the first screen: what has to be there
function partsScreen() {
  const el = $('ht-parts'), dpr = Math.min(2, devicePixelRatio || 1), st = DR.stamper(pic, dpr, 0.9); el.textContent = '';
  const none = document.createElement('canvas'), W = 72; none.width = none.height = W * dpr; none.style.width = none.style.height = W + 'px'; none.setAttribute('role', 'img'); none.setAttribute('aria-label', 'No tools needed'); { const c = none.getContext('2d'); c.scale(dpr, dpr); DR.noTools(DR.canvasPainter(c), 0, 0, W); }
  const ul = document.createElement('ul');
  for (const q of plan.inventory) {
    const li = document.createElement('li'), c = st(q, 128, 84); c.style.width = '128px'; c.style.height = '84px'; c.setAttribute('aria-hidden', 'true');
    const n = document.createElement('b'), t = document.createElement('span'), s = document.createElement('i'); n.textContent = `${q.n}×`; t.textContent = q.name; s.className = 'ht-ink';
    const word = /^label@(\d+)/.exec(q.show.mesh); if (word && d.words[word[1]]) t.setAttribute('aria-label', `LABEL ${d.words[word[1]]}`);
    if (q.i >= 0) for (const code of root.InstructionsPdf.codes(d, plan, q)) { const u = document.createElement('u'), f = root.Filaments.get(code); u.style.background = f.hex; u.title = `${root.Filaments.type(f.type).name} ${f.name}`; s.append(u); }
    li.append(c, n, t); if (q.more) { const m = document.createElement('small'); m.textContent = q.more; li.append(m); } li.append(s); ul.append(li);
  }
  const f = document.createElement('p'); f.className = 'ht-fil'; for (const x of d.filaments) { const a = document.createElement('span'), u = document.createElement('u'); u.style.background = x.hex; a.append(u, `${root.Filaments.type(x.type).name} ${x.name}`); f.append(a); }
  if (plan.tools) el.append(ul, f); else el.append(none, ul, f);
  const x = root.Experimental.text(); if (x) { const p = document.createElement('p'); p.className = 'ht-xp'; p.textContent = `${x.lead} ${x.names.join('; ')}. ${x.tail}`; el.prepend(p); }
  if (!how && !G.value('only_bins')) { const p = el1('p', undefined, 'fx-door'), b = el1('button', 'Something broke?', 'linkish'); b.id = 'ht-broke'; b.addEventListener('click', () => repair()); p.append(b); el.prepend(p); }
  if (!how || how.k !== undefined) root.HowPage.first(el, how); mapIn(el);
}
// the map of the whole project, or of this cabinet: what is written on the parts leads to their places (map.js)
function mapIn(el) {
  const M = root.PlaceMap; if (!M || !M.can() || how && !how.all && !how.whole || G.value('only_bins')) return; const all = Project.cabs().length > 1, drawers = Project.cabs().some(id => Drawers.list(Project.facts(id).get).length > 1); if (!all && !drawers) return;
  const b = document.createElement('button'), c = document.createElement('canvas'), p = document.createElement('p'), t = document.createElement('button'); b.type = t.type = 'button'; b.className = 'ht-map'; b.setAttribute('aria-label', 'The map: where each part goes'); b.append(c); p.className = 'ht-mapsay'; t.className = 'linkish'; t.textContent = 'Find the place of a part'; p.append(G.value('assembly_marks') ? `The number on a part tells its place: ${root.Where.key()}. ` : '', t); el.prepend(b, p);
  const open = () => M.open(how && how.all ? null : { id: Project.now.active, k: -1 }); b.addEventListener('click', open); t.addEventListener('click', open); requestAnimationFrame(() => M.paint(c, { pick: all && !(how && how.all) ? { id: Project.now.active, k: -1 } : null }));
}
function dots() { const el = $('ht-dots'); el.textContent = ''; const b = document.createElement('span'), i = document.createElement('i'); b.className = 'ht-track'; b.append(i); el.append(b); }

// ---------------------------------------------------------------- a step
const called = p => `${p.n} ${p.name}${p.more ? ` (${p.more})` : ''}`;
function show(n) {
  if (!pic) return;
  at = asked() ? 0 : clamp(n, 0, screens() - 1); const s = step(), last = at === screens() - 1; cancelAnimationFrame(frame); frame = 0;
  $('ht-paper').hidden = true; box.classList.remove('papers'); $('ht-parts').hidden = !!s; $('ht-stage').hidden = !s; const go = !at && back1; $('ht-back').disabled = at === 0 && !go && !(fix && fix.cur); box.classList.toggle('asking', asked()); $('ht-back').textContent = go ? 'From the start' : 'Back'; $('ht-next').textContent = last ? s && s.goto ? 'Go on' : fix || how && how.all || !root.HowPage.word(how) ? 'Done' : root.HowPage.word(how) : at ? 'Next' : go ? `Go on at step ${plan.steps[back1 - 1].no || back1}` : 'Start'; note();
  $('ht-dots').querySelector('i').style.width = `${100 * (at + 1) / screens()}%`;
  $('ht-tip').textContent = ''; const all = last && !(how && how.all) && (!how || how.whole) && T.can(); if (all) { const b = document.createElement('button'); b.type = 'button'; b.id = 'ht-all'; b.textContent = 'Put the cabinets together'; b.addEventListener('click', together); $('ht-tip').append(b); } const part = s && s.spare ? printButton() : null, on = s && s.goto ? fix.list.tiles.find(t => t.id === s.goto) : null; if (part) { part.id = 'fx-now'; $('ht-tip').append(part); } if (on) $('ht-tip').append(`It is open. Now the new ${on.name}.`); $('ht-tip').hidden = !all && !part && !on;
  const text = s ? `${s.no ? `Step ${s.no}. ` : ''}${s.title}.${s.times ? ` Do this ${s.times} times.` : ''}${s.parts.length ? ' Parts: ' + s.parts.map(called).join(', ') + '.' : ''}` : asked() ? 'What broke?' : fix ? plan.title : `All parts: ${plan.inventory.map(called).join(', ')}.${plan.tools ? '' : ' No tools needed.'}`;
  $('ht-live').textContent = text; canvas.setAttribute('aria-label', text); if (!s) $('ht-parts').scrollTop = 0; else { home = null; place(); play(); }
  if (box.open && !box.contains(document.activeElement)) $(s ? 'ht-next' : 'ht-parts').focus({ preventScroll: true, ...(coarse.matches ? { focusVisible: false } : {}) });          // (what had the keyboard is hidden now)
}
const next = () => { if (asked() || !plan) return; if (at === screens() - 1) { if (step() && step().goto) choose(step().goto); else root.HowPage.done(fix ? { repair: true } : how); return; } const n = !at && back1 ? back1 : at + 1; back1 = 0; show(n); }, back = () => { if (fix && !at) { if (fix.cur) ask(); return; } if (at || !back1) { show(at - 1); return; } back1 = 0; show(1); };
// everything that stands still is drawn once; the big picture anew for every frame
function place() {
  const s = step(), r = $('ht-stage').getBoundingClientRect(), w = Math.floor(r.width), h = Math.floor(r.height); if (!s || !w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = w * dpr; canvas.height = h * dpr; canvas.dpr = dpr;
  const b = document.createElement('canvas'); b.width = canvas.width; b.height = canvas.height; const bg = b.getContext('2d'); bg.fillStyle = '#fff'; bg.fillRect(0, 0, b.width, b.height); bg.scale(dpr, dpr); const p = DR.canvasPainter(bg);
  const key = `${dpr}`; if (!stamps || stamps.key !== key) { stamps = DR.stamper(pic, dpr, 0.95); stamps.key = key; }
  L = DR.layout(p, s, w, h, { text: 11, zoom: true }); DR.furniture(p, pic, s, L, 0, 0, dpr, stamps); pic.load(s); DR.zooms(p, pic, s, L, 0, 0, dpr, 1, null);
  if (s.frame) p.rect(L.main.x, L.main.y, L.main.w, L.main.h, { r: 6, stroke: DR.INK, lw: 1.6 });
  base = b; const old = home, v = DR.view(pic, s, L.main.w, L.main.h); if (!old) view = v; else { view = { ...v, az: view.az, el: view.el, px: v.px * view.px / old.px }; } home = v; paint(null, 1, 2);
}
function paint(t, alpha, ss) {
  const s = step(), dpr = canvas.dpr, m = L.main; pic.set(s, t); const im = pic.draw(view, dpr, 1, ss);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); g.beginPath(); const e = s.frame ? 1 : 0; g.rect(m.x + e, m.y + e, m.w - 2 * e, m.h - 2 * e); g.clip(); g.drawImage(im, m.x, m.y, m.w, m.h);
  if (alpha > 0.01) DR.allArrows(DR.canvasPainter(g), pic, s, view, m.x, m.y, clamp(5.4 * L.u, 4, 8), alpha); g.restore();
}
// the movement: a moment of rest with the arrows, the way in, a moment of rest in place; a few times, then it stays as on paper
const REST = 900, END = 1100, WAY = 1500, LOOPS = 8;
function play() { cancelAnimationFrame(frame); t0 = 0; lastFrame = 0; if (still.matches || !step() || !step().move.length) { moving = false; paint(null, 1, 2); return; } moving = true; frame = requestAnimationFrame(tick); }
function tick(now) {
  if (!box.open || !step() || making || !$('ht-paper').hidden) return; frame = requestAnimationFrame(tick);
  if (document.hidden) return; if (!t0) t0 = now; if (lastFrame) slow = slow * 0.9 + (now - lastFrame) * 0.1; lastFrame = now;
  const s = step(), turns = Math.max(0, ...s.move.map(m => m.turn || 0)) + 1, way = WAY * Math.max(turns, Math.max(...s.move.map(m => m.path.length > 2 ? 1.5 : 1))), all = REST + way + END, q = now - t0, u = q % all, late = s.show > 0.9;
  if (q > LOOPS * all) { cancelAnimationFrame(frame); moving = false; paint(null, 1, 2); return; }
  const f = clamp((u - REST) / way, 0, 1), n = Math.floor(f * turns), e = f >= 1 ? 1 : (n + ease(f * turns - n)) / turns, fade = u < REST ? 1 : clamp(1 - (u - REST) / 260, 0, 1);
  paint(e, late ? clamp((u - REST - way) / 200, 0, 1) : fade, slow > 26 ? 1 : 2);
}
const ease = x => x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x), redraw = () => { if (step() && !moving) paint(null, 1, 2); };

// ---------------------------------------------------------------- hands: drag turns, a quick stroke to the side goes on or back, two fingers or the wheel zoom
const touch = new Map(); let down = null, spread = 0;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touch.set(e.pointerId, [e.clientX, e.clientY]); down = touch.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now(), az: view.az, el: view.el, type: e.pointerType } : null; spread = 0; });
canvas.addEventListener('pointermove', e => {
  if (!touch.has(e.pointerId) || !view) return; const o = touch.get(e.pointerId); touch.set(e.pointerId, [e.clientX, e.clientY]);
  if (touch.size > 1) { const [a, b] = [...touch.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (spread) zoom(l / spread); spread = l; return; }
  // the start of a finger's quick stroke does not turn the picture yet
  if (down && down.type === 'touch' && performance.now() - down.t < 140) return;
  view.az -= (e.clientX - o[0]) * 0.45; view.el = clamp(view.el + (e.clientY - o[1]) * 0.45, -89, 89); redraw();
});
const up = e => {
  if (!touch.delete(e.pointerId)) return; spread = 0; if (!down || touch.size) return; const dx = e.clientX - down.x, dy = e.clientY - down.y, t = performance.now() - down.t, o = down; down = null; if (e.type === 'pointercancel') return;
  if (t < 320 && Math.abs(dx) > 45 && Math.abs(dx) > 1.7 * Math.abs(dy)) { view.az = o.az; view.el = o.el; if (dx < 0) { if (at < screens() - 1) show(at + 1); else redraw(); } else back(); }
  else if (t < 300 && Math.hypot(dx, dy) < 6 && !moving) play();
};
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('dblclick', () => { view = { ...home }; redraw(); });
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))); }, { passive: false });
function zoom(f) { view.px = clamp(view.px * f, home.px * 0.6, home.px * 6); redraw(); }
// the parts screen is ordinary scrolling; a quick stroke to the left starts
let swipe = null; $('ht-parts').addEventListener('touchstart', e => { swipe = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY, performance.now()] : null; }, { passive: true });
$('ht-parts').addEventListener('touchend', e => { if (!swipe) return; const c = e.changedTouches[0], dx = c.clientX - swipe[0], dy = c.clientY - swipe[1]; if (performance.now() - swipe[2] < 320 && dx < -45 && Math.abs(dx) > 1.7 * Math.abs(dy)) next(); }, { passive: true });

$('ht-next').addEventListener('click', next); $('ht-back').addEventListener('click', back); $('ht-up').addEventListener('click', () => root.HowPage.up()); $('ht-again').addEventListener('click', () => open('again'));
// (on the document: with nothing in the viewer in use, the keys go to the page behind it)
document.addEventListener('keydown', e => {
  if (!box.open || !plan || !pic || e.metaKey || e.ctrlKey || e.altKey || !box.contains(e.target) && e.target !== document.body) return; e.stopPropagation(); if (!$('ht-paper').hidden) return; const k = e.key;
  if (asked()) return; if (k === 'ArrowRight' || k === 'PageDown') { if (at < screens() - 1) show(at + 1); } else if (k === 'ArrowLeft' || k === 'PageUp') back(); else if (k === 'Home') show(0); else if (k === 'End') show(screens() - 1); else return; e.preventDefault();
});
new ResizeObserver(() => { if (box.open && plan && step() && $('ht-paper').hidden && !making) place(); }).observe($('ht-stage'));
document.addEventListener('visibilitychange', () => { lastFrame = 0; });

// ---------------------------------------------------------------- the PDF
const paper = (on, text = '') => { $('ht-paper').hidden = !on; box.classList.toggle('papers', on); $('ht-psay').textContent = text; if (!on) { if (step()) { place(); play(); } } };
$('ht-pdf').addEventListener('click', () => { if (!plan || making) return; $('ht-parts').hidden = $('ht-stage').hidden = true; paper(true, 'This saves a PDF for you to print. Which paper?'); const us = /-(US|CA|MX)$/i.test(navigator.language || ''); $('ht-paper').querySelector(`[data-paper=${us ? 'letter' : 'a4'}]`).focus(); });
$('ht-pclose').addEventListener('click', () => { $('ht-paper').hidden = true; show(at); });
for (const b of box.querySelectorAll('[data-paper]')) b.addEventListener('click', () => savePdf(b.dataset.paper));
async function savePdf(size) {
  if (making) return; making = true; const mine = run, tell = t => { $('ht-psay').textContent = t; }, bar = $('ht-pbar'), H = root.Host, bs = [...$('ht-paper').querySelectorAll('button')]; bs.forEach(b => { b.disabled = true; }); $('ht-pdf').disabled = $('ht-next').disabled = $('ht-back').disabled = true;
  try {
    tell('One moment…'); if (H.files === undefined) await Promise.race([H.filesKnown, new Promise(r => setTimeout(r, 8000))]);
    if (!H.files) { tell('This device cannot save files from this page. You can follow the steps right here.'); return; }
    tell('Drawing the pages…'); bar.hidden = false; bar.value = 0; const t = performance.now(), blob = await root.InstructionsPdf.make({ design: d, kit, plan, pic, map: root.PlaceMap && root.PlaceMap.can() && !(how && !how.all && !how.whole) && !G.value('only_bins') ? { all: !!(how && how.all), id: Project.now.active } : null, paper: size, link: how ? how.link || '' : root.Designs.stepsLink(asItStands().state), say: (n, all) => { bar.value = n / all; if (mine !== run) throw new Error('closed'); } });
    root.gfdInstructions = { blob, ms: performance.now() - t };
    const v = G.value, name = `${G.fileName(d.name) || `gridfinidrawer_${v('grid_width')}x${v('grid_depth')}x${d.n}`}${how ? '_' + how.file : ''}_instructions.pdf`; await H.files.save({ filename: name, data: blob }); tell(`Saved ${name} (${(blob.size / 1e6).toFixed(1)} MB). Open it to print it.`);
  } catch (e) { if (mine === run) { console.error(e); tell('The PDF could not be saved. Try again.'); } }
  finally { making = false; bar.hidden = true; bs.forEach(b => { b.disabled = false; }); $('ht-pdf').disabled = $('ht-next').disabled = false; if (mine === run) $('ht-back').disabled = at === 0; }
}

// ---------------------------------------------------------------- the two doors: the Print tab, and the question that a shared link asks
const door = $('howtoopen'); if (door) door.addEventListener('click', () => open());
const shared = $('in-build'); if (shared) shared.addEventListener('click', () => { $('in-open').click(); open(); });
root.InstructionsView = { box, showBox, get how() { return how; }, blank(title) { how = { blank: true }; run++; clean(); showBox(); upTo(); $('ht-title').textContent = title; box.classList.remove('waiting', 'papers', 'words'); box.classList.add('asking'); for (const id of ['ht-stage', 'ht-paper', 'ht-again', 'ht-report', 'ht-wait', 'ht-tip']) $(id).hidden = true; const el = $('ht-parts'); el.textContent = ''; el.hidden = false; el.scrollTop = 0; return el; }, open, together, repair, get plan() { return plan; }, asItStands, show, get state() { return { at, screens: plan ? screens() : 0, moving, slow, id: step && plan && step() ? step().id : '' }; } };
})(window);
