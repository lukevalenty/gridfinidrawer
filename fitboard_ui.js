// The page of the fit board (fitboard.js): save its print, try the two inserts, tap where they are. Opened from a printer's own page in the print view (printroom.js: askPrinter).
//   FitBoardUI.section(id, codes, again): what this printer knows, one line for each filament        .open(id, code, done)
// Nobody has to do this: it never opens by itself, and nothing waits for it.
'use strict';
{
const $ = id => document.getElementById(id), F = FitBoard, K = PrintPlan.kit, R = PrintRoom, { make, button } = R.words1, fil = c => Filaments.get(c), hard = c => fil(c).family !== 'TPU', G = window.gfd;
const fitsOf = id => (K.unitOf(id) || {}).fit3 || {}, both = n => n.map(x => x || '–').join(' and ');
function set(id, key, n) { const f = { ...fitsOf(id) }; if (n) f[key] = n; else delete f[key]; K.setUnit(id, { fit3: f, ...(n ? { fitOld: false } : {}) }); R.refresh1(); }

// (before there is a plan: the filament of the cabinet's sides)
const usual = id => { try { return Paint.filament(G.state.paint, 'cabinet_side_left', 'body', K.unitOf(id).r.bed); } catch (_) { return '10100'; } };
function section(id, codes, again) {
  const some = codes.filter(hard), all = some.length ? some : [usual(id)].filter(hard), kinds = [...new Set([...all.map(F.kind), ...Object.keys(fitsOf(id)).map(k => k.split('|')[0])])]; if (!kinds.length) return null;
  const g = make('fieldset', 'fb-sec'), l = make('legend', '', 'How it prints'); l.append(' ', make('small', 'xp', 'Experimental')); g.append(l);
  const row = (name, say, code, n) => { const r = make('div', 'fb-row'), t = make('div'), b = button('', n ? 'Change' : 'Calibrate', () => open(id, code, again), `${n ? 'Change' : 'Calibrate'}: ${name}`); t.append(make('b', '', name), make('small', '', say)); r.append(t, b); g.append(r); };
  for (const k of kinds) {
    const mine = all.filter(c => F.kind(c) === k), n = fitsOf(id)[k], own = Object.keys(fitsOf(id)).filter(x => x.startsWith(k + '|')).map(x => x.split('|')[1]).filter(Filaments.known), like = mine[0] || own[0] || '10100';
    row(k, n ? `${both(n)}${mine.length > 1 || own.length ? ', for every color without its own numbers' : ''}` : 'Not tried yet. It prints as it always did.', like, n);
    for (const c of own) row(fil(c).label, `${both(fitsOf(id)[F.keyOf(c, true)])}, its own numbers`, c, true);
  }
  if ((K.unitOf(id) || {}).fitOld) g.append(make('p', 'notice', 'Your numbers came from an older board, with a dot or a square. It was too tight, so they are not used any more. The new board has a triangle.'));
  g.append(make('p', 'note', 'One small print shows how well parts will fit. Without it, parts go together only if your printer is accurate: at most 0.05 mm too big on each side. If you don’t know, print it first.')); return g;
}

// ---- snug or easy (fitboard.js: hold). One calm line before the print file, only where panels of a cabinet are in it. h: kit.holdOf(). again: draws the place anew
function line(h, again) {
  if (!h || h.own) return null; const p = make('p', 'note fb-line'), names = l => R.words1.list([...new Set(l)]);
  if (h.hold === 'snug') { p.append(`The cabinet is made snug for ${names(h.by)}.`); return p; }
  const s = h.stop.find(x => ['unknown', 'half'].includes(x.why)), fat = h.stop.filter(x => x.why === 'fat'); if (!h.stop.length) return null;
  if (!s) { p.append(fat.length ? `The cabinet keeps a little play, because ${names(fat.map(x => x.name))} ${new Set(fat.map(x => x.name)).size > 1 ? 'print' : 'prints'} a bit fat.` : 'The cabinet keeps a little play. At this size a snug one might not close.'); return p; }
  const known = h.by.filter(n => !h.stop.some(x => x.name === n)), b = button('linkish', 'Show me', () => { let id = s.id; if (!id) { K.own(G.state.bed); id = K.printers().find(x => x.bed === G.state.bed).id; } open(id, s.code || usual(id), again); }, 'Show me the calibration print'); b.dataset.k = 'fitline';
  p.append(make('b', '', 'Want a firmer cabinet?'), ` Print a small calibration board${known.length || h.stop.some(x => x.name !== s.name) ? ` on ${s.name}` : ''} first: about 1 hour, 28 g. Then the page fits the cabinet to your printer. `, b); return p;
}
// the one place to decide it by hand (printroom.js: askPrinters)
function choice() {
  const g = make('fieldset', 'fb-hold'), s = make('select'), n = make('p', 'note'), h = () => K.holdOf(G.state), now = () => { n.textContent = { easy: 'The panels go together easily and keep a little play.', snug: 'Only for a printer that prints true (3 on the calibration board). On one that prints fat, or on a large cabinet, the back may not close.' }[K.me.hold] || (h().hold === 'snug' ? 'Now: snug, by the numbers of your printers.' : h().stop.some(x => x.why === 'long') ? 'Now: a little play. Snug is only worked out for cabinets up to 4 units wide and deep.' : 'Now: a little play. Snug as soon as every printer in use has its numbers.'); };
  s.append(new Option('The page decides', ''), new Option('Always with a little play', 'easy'), new Option('Always snug', 'snug')); s.value = K.me.hold; s.setAttribute('aria-label', 'How the cabinet’s panels sit'); s.addEventListener('change', () => { K.setHold(s.value); now(); R.refresh1(); show(); }); now();
  g.append(make('legend', '', 'How the cabinet’s panels sit'), s, n); return g;
}
// under Single parts, before the button for the file
function show() {
  const at = $('fitline'), plan = G.state.chosen && !G.value('only_bins') && G.planNow().some(e => F.PANELS.includes(e.part)), h = plan && K.holdOf(G.state, G.state.bed), p = h && line(h.by.length ? h : { ...h, stop: [{ why: 'unknown', name: '' }] }, show); at.replaceChildren(...(p ? [p] : [])); at.hidden = !p;
}

// ---- the board as it lies there, turned over: every pocket is a button. Places in mm, as in fit_board.json
const W = 140, H = 88.6, at = (e, x, y, w, h) => { e.style.left = `${x / W * 100}%`; e.style.top = `${(H - y - h) / H * 100}%`; e.style.width = `${w / W * 100}%`; e.style.height = `${h / H * 100}%`; return e; };
const block = (x, y, w, h, c) => `<path class="${c}" d="M${x} ${H - y - 3}v${3 - h}h${w}v${h - 3}l-3 3h${6 - w}z"/>`, leg = (x, y, w, h, c, m) => `<path class="${c}" d="${m ? `M${x + w} ${H - y}v${-h}h${-w}v${h - 3}l3 3z` : `M${x} ${H - y}v${-h}h${w}v${h - 3}l-3 3z`}"/>`;
function board(n, tap) {
  const b = make('div', 'fb-board'), X = i => 14 + (i - 1) * 21.6, Y = i => 12 + (i - 1) * 11.4, yg = H - 11.4, s = [], w = 'fb-hole';
  s.push(`<rect class="fb-plate" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="2"/><rect class="fb-open" x="22.5" y="${H - 9 - 59.6}" width="101" height="59.6" rx="2"/><path class="fb-sign" d="M125.5 ${H - yg - 2}h5l-2.5 -4.4z"/><rect class="fb-sign" x="1.5" y="${H - 70.5}" width="7" height="1.9"/>`);
  for (let i = 1; i <= F.MOST; i++) { s.push(block(X(i) - 9.3, yg, 18.6, 8, w), leg(11.7, Y(i), 7, 8, w), leg(127.3, Y(i), 7, 8, w, true), `<text x="${X(i)}" y="${H - yg + 5.3}">${i}</text><text x="5" y="${H - Y(i) - 2.4}">${i}</text>`); }
  if (n[1]) s.push(`<rect class="fb-in" x="10" y="${H - Y(n[1]) - 8}" width="126" height="8" rx=".8"/><rect class="fb-sign" x="69.5" y="${H - Y(n[1]) - 5}" width="7" height="1.9"/>`);
  if (n[0]) s.push(`<rect class="fb-in" x="${X(n[0]) - 10.5}" y="${H - yg - 9.6}" width="21" height="9.6" rx=".8"/><path class="fb-sign" d="M${X(n[0]) - 2.5} ${H - yg - 2.8}h5l-2.5 -4.4z"/>`);
  b.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s.join('')}</svg>`;
  const spot = (r, i, ...p) => { const e = at(button('', undefined, () => tap(r, i), `${r ? 'Long bar' : 'Block with the triangle'} in ${i}`), ...p); e.setAttribute('aria-pressed', String(n[r] === i)); e.dataset.k = `${r}${i}`; b.append(e); };
  for (let i = 1; i <= F.MOST; i++) spot(0, i, X(i) - 10.8, yg - 6.4, 21.6, 17.4); for (let i = F.MOST; i > 0; i--) spot(1, i, 0, Y(i) - 1.7, W, 11.4);
  return b;
}

// ---- its print
let shapes = null;
async function save(id, code, say) {
  const p = K.printers().find(x => x.id === id); say('Making the board …');
  if (!shapes) shapes = fetch('fit_board.json?v=e1d0bd8').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch(e => { shapes = null; throw e; });
  const d = await shapes, M = F.PARTS.map(([k]) => F.mesh(d[k])), ground = { ...K.groundOf(id) }, job = F.job(code, Fit.BEDS[p.bed], `Fit board, ${p.name}`); delete ground.fit;      // (the board itself is never corrected)
  if (!job) { say(`The board is 16 by 13 cm. That is too big for the ${K.nameOf(p.bed)}.`); return; }
  const m = await Engine.mark(Where.stl(M[0]), F.source(p.name, fil(code).label, d)); M[0] = { ...Plater.parseSTL(m.bytes, [0, 0, 0]), size: M[0].size, centre: [0, 0, 0] };
  const o = await G.write3mf(F.plan, M, p.bed, { ...ground, job, title: `Fit board, ${p.name}`, description: `Shows how ${p.name} prints ${fil(code).label}.` }), name = `Fit board ${G.plainText(`${p.name} ${fil(code).label}`).replace(/[\\/:*?"<>|]+/g, ' ').trim()}${o.ext}`;
  const r = await Host.files.save({ filename: name, data: o.bytes instanceof Blob ? o.bytes : new Blob([o.bytes], { type: o.type }) }); say(Host.said(r, `Saved: ${name}. Print it with the filament ${fil(code).label}, then come back here.`));
}

function open(id, first, done) {
  const p = K.printers().find(x => x.id === id), kind = F.kind(first), had = F.find(fitsOf(id), first); let code = first, n = had ? had.n.slice() : [null, null], own = !!(had && !had.borrowed), msg = '', busy = false, none = false;
  const colors = [...new Set([first, ...(StepPlan.codes || []).filter(c => hard(c) && F.kind(c) === kind), ...(Filaments.colorsOf(fil(first).type) || []).map(c => c.code)])];
  const d = R.sheet(`${p.name}, ${kind}`, c => {
    const keep = () => { const l = F.clean(n), key = F.keyOf(code, own); if (l) set(id, key, l); };
    const draw = () => {
      const was = document.activeElement && c.contains(document.activeElement) ? document.activeElement.dataset.k : '', one = make('section'), two = make('section'), h = (no, t) => { const x = make('h3', 'fb-h'); x.append(make('span', 'fb-no', no), t); return x; }, sel = make('select'), lb = make('label', 'lb', 'The spool you try');
      sel.append(...colors.map(x => new Option(fil(x).name, x))); sel.value = code; sel.dataset.k = 'spool'; sel.addEventListener('change', () => { code = sel.value; const f = F.find(fitsOf(id), code); n = f ? f.n.slice() : [null, null]; own = !!(f && !f.borrowed); msg = ''; draw(); }); lb.append(sel);
      const b = button('primary wide', busy ? 'Making it …' : 'Save the board', async () => { if (busy) return; busy = true; draw(); try { await save(id, code, t => { msg = t; draw(); }); } catch (e) { msg = 'That did not work. Check your internet connection, then try again.'; console.error(e); } busy = false; draw(); }); b.dataset.k = 'save'; b.disabled = busy;
      one.append(h('1', 'Print the fit board'), lb, b, make('p', 'note', 'One board and two pieces to push in, about an hour, 28 g.')); const say = make('p', 'fb-say', msg); say.setAttribute('role', 'status'); one.append(say);
      two.append(h('2', 'Try the pieces, then tap where they fit'), make('p', '', 'The board has a triangle on it. Older ones, with a dot or a square, count otherwise. Turn the board over. Push each piece in by hand and start at 1. Leave it in the highest number where no gap is left.'), board(n, (r, i) => { n[r] = i; none = false; keep(); draw(); }));
      const x = button('linkish', 'A piece does not even go into 1', () => { none = !none; draw(); }); x.dataset.k = 'none'; x.setAttribute('aria-expanded', String(none)); two.append(x);
      if (none) two.append(make('p', 'notice', 'Then this printer prints very fat with this filament, more than the page can make up for. Run the flow calibration in your slicer, then print a new board. Until then everything prints as it always did.'));
      const kids = [one, two], l = F.clean(n);
      if (l) {
        const r = make('section', 'fb-res'); r.setAttribute('role', 'status'); r.append(make('h3', '', l[0] && l[1] ? `${l[0]} and ${l[1]}` : `${l[0] || l[1]}, and one is missing`)); for (const t of F.says(l)) r.append(make('p', '', t));
        if (F.odd(l)) r.append(make('p', 'notice', 'These two are far apart. Try both pieces once more.')); if (!l[0]) r.append(make('p', '', 'The block with the triangle is the important one.'));
        const f = make('fieldset', 'fb-for'); f.append(make('legend', '', 'Use these numbers for')); for (const [v, t] of [[false, `Every ${kind} in ${p.name}`], [true, `Only ${fil(code).name}`]]) { const q = make('label', 'rm-tick'), i = make('input'); i.type = 'radio'; i.name = 'fb-for'; i.checked = own === v; i.dataset.k = `for${v}`; i.addEventListener('change', () => { if (own) set(id, F.keyOf(code, true), null); else if (!fitsOf(id)[F.keyOf(code, true)] && had === null) set(id, F.keyOf(code), null); own = v; keep(); draw(); }); q.append(i, make('span', '', t)); f.append(q); }
        const z = button('linkish', 'Forget these numbers', () => { set(id, F.keyOf(code, own), null); const g = F.find(fitsOf(id), code); n = g ? g.n.slice() : [null, null]; own = false; draw(); }); z.dataset.k = 'forget'; r.append(f, z); kids.push(r);
      }
      kids.push(make('p', 'note', (F.USED ? 'Your next print files use the numbers. ' : 'Your print files stay as they are for now. ') + 'The numbers belong to how the printer is set now, so after a new nozzle or a flow calibration, print a new board. The numbers stay in this browser and are never in a link.'));
      c.replaceChildren(...kids); const e = was && c.querySelector(`[data-k="${was}"]`); if (e) e.focus({ preventScroll: true });
    }; draw();
  }, 'fb-sheet'); d.addEventListener('close', () => { if (done) done(); }); return d;
}
window.FitBoardUI = { section, open, save, line, choice, show };
}
