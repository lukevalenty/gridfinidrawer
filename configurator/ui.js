// The five steps (tabs), and the pages around them: Home (home.js), Take a picture (photo.js), My projects, All settings, Arrange. Settings, rendering and files are in app.js (window.gfd).
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, V = n => G.value(n);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const button = (cls, text) => { const b = make('button', cls, text); b.type = 'button'; return b; };
const ICON = {
  workshop: '<path d="M4 34h36M8 34v5M36 34v5"/><rect class="f" x="12" y="10" width="20" height="24" rx="1.5"/><path d="M12 18h20M12 26h20M20 14h4M20 22h4M20 30h4"/>',
  carry: '<path d="M15 12V7a3 3 0 013-3h8a3 3 0 013 3v5"/><rect class="f" x="8" y="12" width="28" height="24" rx="4"/><path d="M8 20h28M8 28h28M19 16h6M19 24h6M19 32h6"/>',
  light: '<path class="f" d="M8 32l3-9L28 6l6 6-17 17z"/><path d="M25 9l6 6"/>', medium: '<path class="f" d="M27 6a8 8 0 00-7 11L7 30l5 5 13-13a8 8 0 0011-8l-5 4-5-5z"/>',
  heavy: '<path class="f" d="M14 6h16v6H14z"/><path d="M18 12v20l4 5 4-5V12M18 18l8 3M18 24l8 3M18 30l8 3"/>', very_heavy: '<path class="f" d="M9 6h8v15a5 5 0 0010 0V6h8v15a13 13 0 01-26 0z"/><path d="M9 13h8M27 13h8"/>',
  sliders: '<path d="M4 8h36M4 36h36"/><path d="M10 12h28M10 32h28" stroke-width="3.4"/><path class="f" d="M4 16h28v12H4z"/>', simple: '<path d="M14 11h26M14 33h26"/><path class="f" d="M4 15h28v14H4z"/>',
  original: '<rect x="3" y="8" width="38" height="24" rx="2"/><path class="f" d="M13 18h18l-3 7H16z"/>', flip_pull: '<rect x="3" y="8" width="38" height="24" rx="2"/><path class="f" d="M13 14h18v9a4 4 0 01-4 4H17a4 4 0 01-4-4z"/><path d="M18 14v7h8v-7"/>', none: '<rect x="3" y="8" width="38" height="24" rx="2"/>',
};
const printer = () => Fit.BEDS[G.state.bed].name.replace('Bambu Lab ', '');
const drive = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('change')); };

// ---------------------------------------------------------------- tabs
const TABS = ['Drawers', 'Bins', 'Colors', 'Extras', 'Print'], PANES = ['Home', ...TABS, 'Photo', 'Designs', 'All', 'Arrange', 'Item'];      // Item: the project on a phone (workspace.js)
let tab = 'Home', from = 'Drawers', before = 'Home';       // from: the last step; before: where a page was opened from, for its Back
const level = n => n === 'Home' ? 0 : TABS.includes(n) ? 1 : 2, steps = () => TABS.filter(k => !V('only_bins') || !['Drawers', 'Extras'].includes(k));
// The browser's own Back (a button or a swipe on a phone) goes the same way as the page's: from a page to the step, from a step to Home, and only from Home out of here. Steps take each other's place
const past = (how, n, lv) => { try { history[how]({ ...(history.state || {}), pane: n, lv }, ''); } catch (_) { /* a frame that keeps no history */ } };
function visit(n) { const s = history.state || {}, lv = s.lv || 0, to = level(n); if (s.pane === n) return; past(to > lv ? 'pushState' : 'replaceState', n, to); }
addEventListener('popstate', e => { if (G.hooks.back && G.hooks.back()) return; const n = (e.state || {}).pane || (location.hash ? '' : 'Home'); if (!n || !PANES.includes(n)) return; if (n === tab) { if (!document.documentElement.classList.contains('intro-on')) history.back(); return; } show(n, false, true); });
function show(n, keepPlace, quiet) {
  if (n === 'Start' || !PANES.includes(n)) n = 'Home'; if (n === 'Arrange' && window.Workspace) n = 'Item';      // (several cabinets are the project now)
  if (ready && TABS.includes(n) && !steps().includes(n)) n = 'Bins';      // (only bins: no drawers and no extras)
  if (TABS.includes(tab)) from = tab; if (level(n) === 2 && level(tab) < 2) before = tab;
  tab = n; if (!quiet) { visit(n); if (!ready) landing = n; } document.body.dataset.pane = n;
  for (const k of PANES) $('pane-' + k).hidden = k !== n;
  for (const k of TABS) { const t = $('t-' + k); t.setAttribute('aria-selected', String(k === n)); t.tabIndex = k === (TABS.includes(n) ? n : from) ? 0 : -1; }
  $('designs').setAttribute('aria-pressed', String(n === 'Designs')); if (n === 'Home') $('home').setAttribute('aria-current', 'page'); else $('home').removeAttribute('aria-current');
  $('foot').hidden = ['Home', 'Photo', 'All', 'Arrange', 'Item'].includes(n);
  if (!keepPlace) $('panes').scrollTop = document.querySelector('main').scrollTop = 0;
  tell(''); watch();
  if (n === 'Print') { parts(); G.showPlan(); }
  if (n === 'Bins' && ready) BinsUI.show();
  if (n === 'Home' && window.Home) Home.show(); if (n === 'Photo' && window.Photo) Photo.show();
  G.on.tab(n);
}
for (const k of TABS) $('t-' + k).addEventListener('click', () => show(k));
// the keyboard and the screen reader go along. The ring is for people who use the keys: Safari would show it after every tap
let touched = false; for (const [e, on] of [['pointerdown', true], ['keydown', false]]) addEventListener(e, () => { touched = on; }, true);
const focusOn = el => el.focus({ preventScroll: true, ...(touched ? { focusVisible: false } : {}) });
$('home').addEventListener('click', () => { show('Home'); focusOn($('h-home')); });
$('tabs').addEventListener('keydown', e => {
  const T = steps(), n = T.length, i = T.indexOf(document.activeElement.id.slice(2)), to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
  if (to === undefined || i < 0) return;
  e.preventDefault(); show(T[to]); $('t-' + T[to]).focus();
});
document.querySelector('aside').addEventListener('click', e => {
  const b = e.target.closest('.next, .golink, .goback'); if (!b) return;
  const to = !b.classList.contains('goback') ? b.dataset.tab : b.dataset.tab ? from : before; if (!to) return;      // (the arrangement's own Next has no tab; its way back is always one cabinet)
  show(to); focusOn(to === 'Home' ? $('h-home') : $('t-' + tab));
  if (b.dataset.at) { const f = $(b.dataset.at); f.open = true; toView(f, 0); }            // (to something folded away there)
});
// from another tab: to the Print tab. On that tab: the file, or what is still missing for it
$('xall').addEventListener('click', () => {
  if (tab === 'Arrange') { $('ar-next').click(); return; }
  if (tab !== 'Print') { show('Print'); return; }
  const plan = !$('planroom').hidden, ask = document.body.classList.contains('several') ? $('planset') : $('askprinter'), el = plan ? $('planroom') : !G.state.chosen ? ask : $('x3mf').hidden ? $('nofiles') : $('x3mf');
  if (plan) { el.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); return; }
  toView(el, 0.5, true);
  if (el === ask) ask.querySelector('select').focus({ preventScroll: true }); else if (el === $('x3mf') && !el.disabled) { el.focus({ preventScroll: true }); el.click(); }
});
$('designs').addEventListener('click', () => show(tab === 'Designs' ? before : 'Designs'));
$('allsettings').addEventListener('click', () => show('All'));
$('undo').addEventListener('click', G.undo); $('redo').addEventListener('click', G.redo);
addEventListener('keydown', e => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase() !== 'z' || /^(text|search|number)$/.test(e.target.type || '')) return; const box = document.querySelector('dialog[open]');
  if (box) { if (box.id === 'picker') { e.preventDefault(); Colors.back(e.shiftKey); } return; }
  e.preventDefault(); if (e.shiftKey) G.redo(); else G.undo();
});

// ---------------------------------------------------------------- choices as cards
function cards(id, list, press) {
  for (const c of list) {
    const b = button('card'), t = make('span');
    b.dataset.v = c.v; b.innerHTML = `<svg viewBox="0 0 44 40" aria-hidden="true">${ICON[c.v]}</svg>`;
    t.append(make('b', '', c.n)); if (c.t) t.append(make('small', '', c.t));
    b.append(t); b.addEventListener('click', () => press(c.v)); $(id).append(b);
  }
}
const mark = (id, v) => { for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.v === v)); };
// what el shows stays where it is on the screen while f changes the things above it
function stay(el, f) { const p = $('panes'), y = el.getBoundingClientRect().top; f(); const d = el.getBoundingClientRect().top - y; if (d && el.isConnected) p.scrollTop += d; }
cards('usecards', [{ v: 'workshop', n: 'Desk or bench', t: 'Stays in one place' }, { v: 'carry', n: 'Carry case', t: 'With a handle and a lock' }], v => { if (v !== G.state.use) drive('use', v); });
cards('loadcards', [{ v: 'light', n: 'Craft supplies', t: 'up to 1 kg (2 lb)' }, { v: 'medium', n: 'Small tools', t: '1 to 3 kg (2 to 7 lb)' }, { v: 'heavy', n: 'Screws and bolts', t: '3 to 6 kg (7 to 13 lb)' }, { v: 'very_heavy', n: 'Solid metal', t: '6 to 14 kg (13 to 31 lb)' }], v => { if (v !== G.state.load) drive('load', v); });
for (const id of ['ink', 'useink', 'backcode']) for (const o of $(id).options) { const b = button('', o.textContent); b.dataset.v = o.value; b.addEventListener('click', () => drive(id, o.value)); $(id + 'seg').append(b); }
for (const [v, n] of [['all', 'Everything'], ['drawer', 'One drawer'], ['parts', 'Some parts']]) { const b = button('', n); b.dataset.v = v; b.addEventListener('click', () => choose(v)); $('whatseg').append(b); }

// ---------------------------------------------------------------- numbers: minus, the number, plus. A button that is off stays in reach; the reason stands below. Holding one goes on and on.
// A button that is off says why when it is tapped.
function holding(b, f) {
  let t = 0, ran = false; const stop = () => { clearTimeout(t); t = 0; }, go = () => { if (b.why || b.disabled || !b.isConnected) return stop(); ran = true; f(); t = setTimeout(go, 130); };
  b.addEventListener('pointerdown', e => { ran = false; stop(); if (!e.button) t = setTimeout(go, 500); }); for (const e of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) b.addEventListener(e, stop);
  b.addEventListener('contextmenu', e => { if (t) e.preventDefault(); }); b.addEventListener('click', e => { stop(); if (ran && e.detail) { ran = false; return; } if (b.why) tell(b.why, false, b.fix); else f(); });
}
// a field for a number that is there already gets the same box. by: one step; from: where plus begins while it is empty
function boxed(i, name, unit, by = 1, from) {
  const s = make('div', 'stepper typed'), less = button('', '−'), more = button('', '+'), face = make('div', 'face'); (i.closest('.row') || i).replaceWith(s);
  const go = d => { const v = i.value === '' ? null : Number(i.value); if (v === null && !(d > 0 && from)) return; const to = v === null ? from() : Math.max(i.min === '' ? 0 : Number(i.min), Math.min(i.max === '' ? 9999 : Number(i.max), d > 0 ? (Math.floor(v / by + 1e-6) + 1) * by : (Math.ceil(v / by - 1e-6) - 1) * by)); if (to !== v) { i.value = to; i.dispatchEvent(new Event('change', { bubbles: true })); } };
  less.setAttribute('aria-label', `${name}: less`); more.setAttribute('aria-label', `${name}: more`); holding(less, () => go(-1)); holding(more, () => go(1)); i.addEventListener('focus', () => i.select()); face.append(i, make('small', '', unit)); face.addEventListener('click', e => { if (e.target !== i) i.focus(); }); s.append(less, face, more); return s;
}
// type: what a typed text does ('' or why it does not go). With it the number is a field: tap it and type over it
function stepper(el, name, change, type) {
  const less = button('', '−'), out = make('output'), more = button('', '+'), small = make('small'), big = type ? make('input') : make('span'); let was = '';
  holding(less, () => change(-1)); holding(more, () => change(1)); el.classList.toggle('typed', !!type);
  if (type) {
    const put = () => { const t = big.value.trim(); if (!t || t === was) { big.value = was; return; } const no = type(t); if (no || big.value === t) big.value = was; if (no) tell(no); };
    big.type = 'text'; big.inputMode = 'numeric'; big.autocomplete = 'off'; big.enterKeyHint = 'done'; big.maxLength = 12; big.setAttribute('aria-label', name);
    big.addEventListener('focus', () => big.select()); big.addEventListener('change', put);
    big.addEventListener('keydown', e => { if (e.key === 'Enter') big.blur(); else if (e.key === 'Escape') { big.value = was; big.blur(); e.stopPropagation(); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const b = e.key === 'ArrowUp' ? more : less; e.preventDefault(); if (!b.why) { change(b === more ? 1 : -1); big.value = was; big.select(); } } });
    small.setAttribute('role', 'status'); const face = make('div', 'face'); face.append(big, small); face.addEventListener('click', e => { if (e.target !== big) big.focus(); }); el.append(less, face, more);
  } else { out.setAttribute('aria-live', 'polite'); el.append(less, out, more); }
  const set = (b, word, no) => { const why = no && no.no || no || ''; b.why = why; b.fix = no && no.fix;  b.classList.toggle('off', !!why); b.setAttribute('aria-label', `${name}: ${word}${why ? '. ' + why : ''}`); if (why) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); };
  return (v, s, whyLess, whyMore) => { if (type) { was = String(v); if (document.activeElement !== big || big.value === was) big.value = was; if (small.textContent !== s) small.textContent = s; } else out.replaceChildren(v, make('small', '', s)); set(less, 'less', whyLess); set(more, 'more', whyMore); };
}
// a typed number: 6, "42 mm", "1.5 in". -> { n } without a unit, { mm } with one, or null
function read(t) { const m = /^(\d+(?:[.,]\d+)?)\s*(mm|cm|in|inch|inches|")?$/i.exec(t.trim()); if (!m) return null; const v = Number(m[1].replace(',', '.')), u = (m[2] || '').toLowerCase(); return u ? { mm: v * (u === 'mm' ? 1 : u === 'cm' ? 10 : 25.4) } : { n: v }; }
// a height typed for drawers ks of L: { L: the drawers then, said: what became of it if it is another height } or { no: why not }
function typedHeight(L, ks, t) {
  const r = read(t), low = G.lowest(); if (!r) return { no: 'Type a number, for example 6 or 42 mm.' };
  const size = x => typeof x === 'number' ? x : Drawers.lowOf(x) || (x === Drawers.SLIM ? 3 : 2);
  const at = v => L.map((d, k) => { if (!ks.includes(k)) return d; const l = Drawers.ladder(d, low), x = r.mm ? l.find(x => Drawers.mm(Drawers.resize(d, x)) >= r.mm - 0.5) || 20 : l.filter(x => size(x) <= Math.min(v, 20)).pop() || l[0]; return x === d.v ? d : Drawers.resize(d, x); });
  const want = Math.round(r.n || 0), M = at(want), no = cannot(M); if (no) return { no, fix: withSliders(M, ks) }; const got = M[ks[0]], n = got.low || got.u, mm = `${Math.round(Drawers.mm(got))} mm`; if (!n) return { L: M, said: `A ${got.type} drawer: ${mm}.` };
  return { L: M, said: r.n && n !== want ? `${n} is the ${n > want ? 'lowest' : 'tallest'} here.` : r.mm ? `${n} units: ${mm}.` : '' };
}
// what somebody typed as the height of drawers ks. -> why it does not go, or ''
function typeIn(ks, t, first = () => {}) {
  const L = G.drawers(), r = typedHeight(L, ks, t), go = (M, said) => { first(); resized(M, ks, M => redo(M, M.map((_, j) => j), alone(ks)), said); };
  if (r.no) { tell(r.no, false, r.fix && ['Use sliders', () => go(r.fix)]); return ''; } go(r.L, r.said); return '';
}
const alone = ks => ks.length === 1 && picked >= 0 ? ks[0] : undefined;
// one step lower or higher for drawers ks; one that is at its end already waits for the others. -> { M: the drawers then } or { no: why not, fix: the way out, for a message }
function onward(L, ks, by) {
  const low = G.lowest(), M = L.map((d, k) => ks.includes(k) ? Drawers.step(d, by, low) || d : d), all = ks.map(k => L[k]);
  if (ks.every(k => M[k] === L[k])) return { no: by > 0 ? '20 is the tallest drawer.' : ks.length < 2 ? lowestWhy(all[0], low) : all.every(d => d.low) ? 'They are as low as a drawer can be.' : `They are as low as they can be. ${lowestWhy(all.find(d => !d.low) || all[0], low)}` };
  const no = cannot(M), fix = no && withSliders(M, ks); return no ? { no, fix: fix && ['Use sliders', () => resized(fix, ks, M => redo(M, M.map((_, j) => j), alone(ks)))] } : { M };
}
// other heights for drawers ks. Low ones go to the top with that: never without a word
function resized(M, ks, go, said = '') { const o = Drawers.order(M), up = o.some((k, i) => k !== i && ks.includes(k) && i > k); if (up || said) did(() => go(M, ks), [said, up && `${ks.length > 1 ? 'They are' : 'It is'} at the top now. ${Drawers.ORDER_WHY}`].filter(Boolean).join(' ')); else go(M, ks); }
const grid = [['s-width', 'grid_width', 'Width', 1, 'wide'], ['s-depth', 'grid_depth', 'Depth', 2, 'deep']].map(([id, p, name, least, word]) => ({ p, name, least, word, set: stepper($(id), name, d => G.setMany({ [p]: V(p) + d }, id), t => typedSize(p, name, least, t)) }));
function typedSize(p, name, least, t) {
  const r = read(t); if (!r) return 'Type a number of squares, for example 4.'; const slim = Drawers.thin(G.drawers()), N = Drawers.NEEDS, wide = p === 'grid_width', lo = slim ? Math.max(least, wide ? N.width : N.depth) : least, hi = slim && wide ? N.most : 8;
  const want = Math.round(r.n || r.mm / 42); let v = Math.max(lo, Math.min(hi, want)); while (v > lo && !G.fits(G.ifSet({ [p]: v }))) v--; const said = v === want ? '' : `${name}: ${v} is the ${v > want ? 'smallest' : 'largest'} here.`;
  if (v === V(p)) return said; if (said) did(() => G.setMany({ [p]: v }), said); else G.setMany({ [p]: v }); return ''; }
// the smallest size, and why it goes no smaller or no larger than v ('': it does). -> [least, less, more]
function sizeWhy(g, i, v) {
  const slim = Drawers.thin(G.drawers()), low = G.drawers().some(d => d.type === 'thin' && !d.low) ? 'thin' : 'low simple', N = Drawers.NEEDS;
  const least = slim ? i ? N.depth : N.width : g.least, less = slim && v <= least && least > g.least ? `${g.name}: ${least} is the smallest with ${low} drawers.` : v <= g.least ? `${g.name}: ${g.least} is the smallest${g.least > 1 ? ', because the drawer slides need the room' : ''}.` : '';
  const more = slim && !i && v >= N.most ? `Width: ${N.most} is the largest with ${low} drawers.` : v >= 8 ? `${g.name}: 8 is the largest.` : !G.fits(G.ifSet({ [g.p]: v + 1 })) ? `${v} squares is as ${g.word} as the ${printer()} can print.` : '';
  return [least, less, more];
}
// the same for the hand that pulls a side of the cabinet in the picture (grips.js): from the smallest to the largest, with the reasons
function sizeEnds(p) { const i = grid.findIndex(g => g.p === p), g = grid[i]; let lo = V(p), hi = lo; while (!sizeWhy(g, i, lo)[1]) lo--; while (!sizeWhy(g, i, hi)[2]) hi++; return { lo, hi, least: sizeWhy(g, i, lo)[1], most: sizeWhy(g, i, hi)[2] }; }
const sizeTo = (p, v) => { const g = grid.find(g => g.p === p), no = typedSize(p, g.name, g.least, String(v)); if (no) tell(no); };
// and that pulls the top edge of drawer k: the heights it can have, each with how far the edge is from where it is now, and why it goes no further. In one step after the other, as with minus and plus
function highEnds(k) {
  const L = G.drawers(), d = L[k], low = G.lowest(), l = Drawers.ladder(d, low), a = Math.max(0, l.indexOf(d.v)), at = v => L.map((x, j) => j === k && v !== d.v ? Drawers.resize(d, v) : x), z = M => Drawers.pitches(V, M)[k], z0 = z(L), no = i => i < l.length ? cannot(at(l[i])) : '20 is the tallest drawer.', fix = i => { const M = i >= 0 && i < l.length && withSliders(at(l[i]), [k]); return M ? ['Use sliders', () => resized(M, [k], M => redo(M, M.map((_, j) => j), alone([k])))] : undefined; };
  let lo = a, hi = a; while (lo > 0 && !no(lo - 1)) lo--; while (hi < l.length - 1 && !no(hi + 1)) hi++;
  const one = v => { const M = at(v), x = M[k]; return { v, up: z(M) - z0, name: x.type === 'bins' ? `Height ${x.u}` : x.low ? `Height ${x.low}` : x.type === 'slim' ? 'Slim' : 'Thin', mm: `${Math.round(Drawers.mm(x))} mm` }; };
  return { at: a - lo, list: l.slice(lo, hi + 1).map(one), least: lo ? { no: no(lo - 1), fix: fix(lo - 1) } : { no: lowestWhy(at(l[0])[k], low) }, most: { no: no(hi + 1), fix: fix(hi + 1) } };
}
function highTo(k, v) { const L = G.drawers(); resized(L.map((d, j) => j === k ? Drawers.resize(d, v) : d), [k], M => redo(M, M.map((_, j) => j), alone([k]))); }
function size() {
  const c = G.closedSize(), why = [];
  grid.forEach((g, i) => {
    const v = V(g.p), [least, less, more] = sizeWhy(g, i, v);
    g.set(String(v), v > 1 ? 'squares' : 'square', less, more); $(i ? 'mm-d' : 'mm-w').textContent = `${Math.round(c[i])} mm outside`; if (less && least > 1) why.push(less); if (more) why.push(more);
  });
  if (V('grid_depth') < 3 && V('grid_width') > 4) why.push('Wide and shallow: push it shut in the middle.');
  $('sizewhy').textContent = why.join(' ');
}

// ---------------------------------------------------------------- drawers: the rows are the cabinet from the front, top drawer first
const S = L => G.settingsFor(L), fresh = d => ({ ...d, text: '' });
// other drawers: thin ones go on top, and the front colors go along. from: where each one was (undefined: new); at: the one to select
function redo(L, from, at, tag) {
  const o = Drawers.order(L); if (at !== undefined) at = o.indexOf(at);
  const f = o.map(k => from[k]); if (f.some((was, k) => was !== k) || f.length !== G.drawers().length) G.state.paint = Paint.moveFronts(G.state.paint, f);
  if (many) many = many.map(k => f.indexOf(k)).filter(k => k >= 0);
  if (at !== undefined) { picked = at; whole = -1; if (scope >= 0) scope = at; } else if (whole >= 0) whole = f.indexOf(whole);
  G.setMany(S(o.map(k => L[k])), tag);
}
// picked: the selected drawer, or -1; whole: the lowest drawer of a group that is selected as one, or -1. scope, span: the drawers in the settings: -1 all of them, else the
// selected ones, the lowest and how many.  left: said after a label lost characters
let rows = [], picked = -1, whole = -1, scope = -1, span = 1, left = '';
// The workspace for large screens (workspace.js) has a list of its own and says which drawers the settings are for: null: all of them, else their numbers
let bench = false, many = null;
function aim(ks, still) { bench = !!ks || ks === null; many = ks && ks.length > 1 ? ks.slice().sort((a, b) => a - b) : null; whole = -1; picked = ks && ks.length === 1 ? ks[0] : -1; scope = ks && ks.length ? Math.min(...ks) : -1; span = ks && ks.length ? ks.length : 1; if (ready && !still) drawers(); }
function drawerRow(k) {
  const r = make('div', 'drow'), i = make('input'), s = make('div', 'stepper'), name = `drawer ${k + 1} from the bottom`, g = grip(() => ({ at: k, n: 1 }), name);
  r.id = `d-${k}`; i.id = `lab-${k}`; i.type = 'text'; i.maxLength = 60; i.autocomplete = 'off'; i.enterKeyHint = 'done'; i.placeholder = 'No label';
  i.setAttribute('aria-label', `Label of ${name}`); s.setAttribute('role', 'group'); s.setAttribute('aria-label', `Height of ${name}`);
  i.addEventListener('change', () => {
    const was = i.value.trim().replace(/ {2,}/g, ' '), t = Design.printable(i.value).trim(), q = G.labelWords();
    left = t.length < was.normalize('NFC').length ? 'Some characters cannot be printed and were left out.' : ''; q[k] = t; i.value = t; G.setMany({ label_texts: q });
  });
  i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); });
  i.addEventListener('focus', () => select(k));
  r.addEventListener('click', e => { if (e.target === r) { select(k); near(r); } });
  const set = stepper(s, `Height of ${name}`, d => { const r = onward(G.drawers(), [k], d); if (r.no) return; select(k); resized(r.M, [k], M => redo(M, M.map((_, j) => j), k, 'h' + k)); }, t => typeIn([k], t, () => select(k)));
  const o = make('i', 'odd'); o.setAttribute('role', 'img'); r.append(i, s, g, o);
  return { r, i, set, g, o };
}
// ---------------------------------------------------------------- the message at the lower edge of the panel: what just happened, with Undo beside it
const still = matchMedia('(prefers-reduced-motion: reduce)'), cut = (t, n) => [...t].length > n ? [...t].slice(0, n - 1).join('').trimEnd() + '…' : t;
let saying = 0, saidAt = null, born = 0, also = '';                       // saidAt: the design it speaks of; also: what the last change did to other things (app.js: tellOthers)
// fix: [words, what it does]: the one next step it offers
function tell(text, undoable, fix) {
  const el = $('dsay'); clearTimeout(saying); el.replaceChildren(); el.hidden = !text; if (!text) return;
  el.append(make('span', '', text)); saidAt = undoable ? G.stamp : null; born = performance.now();
  if (undoable) { const b = button('', 'Undo'); b.id = 'sayundo'; b.addEventListener('click', e => { G.undo(); tell(''); if (!e.detail) $('redo').focus(); }); el.append(b); }
  if (fix) { const b = button('', fix[0]); b.id = 'sayfix'; b.addEventListener('click', () => { tell(''); fix[1](); }); el.append(b); }
  const gone = () => { if (el.contains(document.activeElement) || el.matches(':hover')) saying = setTimeout(gone, 3000); else tell(''); };
  saying = setTimeout(gone, Math.max(8000, text.length * 90));
}
// Another thing is selected (workspace.js): what was said about the one before goes, with its buttons. A change often selects something itself (a copy, a new drawer): its own words, said just now, stay
const moved = () => { const el = $('dsay'); if (!el.hidden && el.querySelector('button') && performance.now() - born > 700) tell(''); };
// a change made here, and the words for it. The change can add some about other things
function did(f, text) { also = ''; f(); const more = also; tell(`${typeof text === 'function' ? text() : text}${more ? ' ' + more : ''}`, true); }

// ---------------------------------------------------------------- another order: drag the grip, or its arrow keys, or the buttons under the selected drawer. Where a drawer may go: Drawers.places
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, GRIP = svg('<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>'), MORE = svg('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.6"/>');
const TOOLS = [['up', 'Up', '<path d="M12 20V5M6 11l6-6 6 6"/>'], ['down', 'Down', '<path d="M12 4v15M6 13l6 6 6-6"/>'], ['copy', 'Copy', '<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>'],
  ['set', 'Settings', '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'], ['rm', 'Remove', '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>']];
const named = (L, k) => V('label_holder') && V('label_style') !== 'blank' ? L[k].text : '', called = (L, k) => named(L, k) || `drawer ${k + 1}`;
const ORDINAL = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
// n drawers from place `at` on go to place `to`, as far as they may. Returns where they are then; null: they stay, and the page says why. tag: steps for Undo with the same tag soon after each other are one
function moveTo(at, to, n = 1, tag) {
  const L = G.drawers(), [lo, hi] = Drawers.places(L, at, n), rule = to < lo && lo > 0 || to > hi && hi < L.length - n ? Drawers.ORDER_WHY : '';
  to = Math.max(lo, Math.min(hi, to)); if (to === at) { if (rule) tell(rule); return null; }
  const from = Drawers.moved(L, at, to, n), M = from.map(k => L[k]), no = cannot(M); if (no) { tell(`This order does not work. ${no}`); return null; }
  const what = n > 1 ? `The ${n} ${LANES[L[at].lane]}` : named(L, at) || 'The drawer', p = G.pick, high = l => Drawers.pitches(V, l).reduce((a, b) => a + b, 0);
  if (p.drawer !== undefined) G.setPick({ ...p, drawer: from.indexOf(p.drawer) });
  did(() => {
    if (n > 1) { picked = picked < 0 ? -1 : from.indexOf(picked); redo(M, from, undefined, tag); } else redo(M, from, to, tag);
  }, () => {
    // what else the new place changes: how a simple drawer is made, its handle, and the height by a few mm (thin and slim ones)
    const N = G.drawers(), at2 = N.length - n - to + 1, place = to === N.length - n ? 'at the top' : to === 0 ? 'at the bottom' : `${ORDINAL[at2] || 'number ' + at2} from the top`, who = (k, other) => k === to && n === 1 ? 'It' : named(N, k) || other;
    const made = N.map((d, k) => ({ d, k, was: L[from[k]].made, had: L[from[k]].pull })).filter(x => x.d.made !== x.was), fronts = /simple drawers are made/.test(also) ? [] : made.filter(x => x.d.made === 'body_front'), one = made.find(x => x.d.made === 'one_piece'), mm = Math.round((high(N) - high(L)) * 10) / 10;
    return `${what} ${n > 1 ? 'are' : 'is'} ${place} now.${fronts.map(x => x.k ? ` ${who(x.k, `Drawer ${x.k + 1} from the bottom`)} gets a separate front: it is right over a ${N[x.k - 1].type === 'slim' ? 'slim drawer' : 'thin drawer with sliders'}.` : ` ${who(0, 'The new lowest drawer')} gets a separate front, as the lowest drawer always does${x.d.pull !== x.had ? ', and has the standard handle' : ''}.`).join('')}${one && one.d.pull !== one.had ? ` ${who(one.k, 'Another drawer')} is in one piece now and has the fold-out handle.` : ''}${Math.abs(mm) >= 0.5 ? ` The cabinet is ${Math.abs(mm)} mm ${mm > 0 ? 'higher' : 'lower'}.` : ''}${rule ? ' ' + rule : ''}`;
  });
  if (window.Report) Report.did(`Moved ${n > 1 ? `${n} drawers` : 'a drawer'} from place ${at + 1} to place ${to + 1} from the bottom`);
  return to;
}
let holds = 0, held = '';                                                     // held: of all grips together, because the focus goes to another one with every step
function grip(where, name) {
  const g = button('grip');
  // a drawer that has nowhere to go has the same button without the arrows, for what else can be done with it; a group has none
  g.set = (L, at, n) => {
    const [lo, hi] = Drawers.places(L, at, n), can = hi > lo; g.hidden = n > 1 && !can; if (g.can === can) return; g.can = can;
    g.innerHTML = can ? GRIP : MORE; g.classList.toggle('fixed', !can); g.setAttribute('aria-label', can ? `Move ${name}. Drag, or use the up and down arrow keys` : `More for ${name}`);
  };
  g.addEventListener('keydown', e => {
    const by = { ArrowUp: 1, ArrowDown: -1, Home: 1e3, End: -1e3 }[e.key]; if (!by || !g.can || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault();
    if (!e.repeat || !held) held = 'move' + ++holds;                        // a key held down is one step for Undo
    const { at, n } = where(), to = moveTo(at, at + by, n, held); if (to === null) return;
    const b = inBand(to), el = n > 1 || b && !isOpen(b) ? b.g.hidden ? b.r.querySelector('.fold') : b.g : rows[to].g; el.focus({ preventScroll: true }); near(el);
  });
  g.addEventListener('click', () => { if (g.dragged) { g.dragged = false; return; } const { at, n } = where(); if (n > 1) { together(at); return; } if (picked === at) { picked = scope = -1; stay(g, drawers); } else { select(at); near(tools.hidden ? rows[at].r : tools); } });
  g.addEventListener('pointerdown', e => { if (g.can && e.isPrimary && !e.button) drag(e, g, where()); });
  g.addEventListener('touchmove', e => { if (g.dragged && e.cancelable) e.preventDefault(); }, { passive: false });      // Safari now and then scrolls in spite of touch-action, and ends the drag
  return g;
}
// Dragging: only from the grip (touch-action: none there), so the rest of the list still scrolls. The line under the finger moves, the others make room; near the edge of the panel the list scrolls along
function drag(e0, g, { at, n }) {
  const L = G.drawers(), [lo, hi] = Drawers.places(L, at, n), pane = $('panes'), cab = $('cab'), all = [...cab.children].filter(el => el !== tools && el !== dset).map(el => ({ el, r: null }));
  const what = el => { const b = bands.find(b => b.r === el); return b ? { at: b.at, n: b.n, band: b } : { at: rows.findIndex(x => x.r === el), n: 1 }; }, inside = x => x.at >= at && x.at + x.n <= at + n;
  let on = false, y0 = e0.clientY, y = y0, s0 = 0, raf = 0, to = at, past = 0, mine = [], others = [];
  const start = () => {
    on = g.dragged = true; document.body.classList.add('dragging'); cab.classList.add('drag');
    const was = g.getBoundingClientRect().top; stay(g, () => { tools.hidden = true; if (scope >= 0) { scope = -1; dset.hidden = true; } }); y0 += g.getBoundingClientRect().top - was; s0 = pane.scrollTop;      // (open settings close)
    for (const x of all) Object.assign(x, what(x.el), { r: x.el.getBoundingClientRect() });
    mine = all.filter(x => n > 1 ? inside(x) : x.at === at && !x.band); for (const x of mine) x.el.classList.add('held');
    // what it can change places with: single drawers; closed groups, and for a group also open ones, as a whole. [{at, n, els, r}]
    const rest = all.filter(x => !mine.includes(x)), can = x => x.at >= lo && x.at + x.n <= hi + n; for (const x of rest) x.el.classList.toggle('no', !can(x));
    others = rest.filter(can).flatMap(x => {
      if (!x.band) return n > 1 && inBand(x.at) ? [] : [{ ...x, els: [x.el] }]; if (!isOpen(x.band)) return [{ ...x, els: [x.el] }]; if (n < 2) return [];
      const g = rest.filter(y => y === x || !y.band && y.at >= x.at && y.at < x.at + x.n); return [{ ...x, els: g.map(y => y.el), r: { top: Math.min(...g.map(y => y.r.top)), bottom: Math.max(...g.map(y => y.r.bottom)) } }];
    });
  };
  const move = () => {
    raf = 0; const p = pane.getBoundingClientRect(), c = cab.getBoundingClientRect(), over = y < p.top + 44 ? y - p.top - 44 : y > p.bottom - 44 ? y - p.bottom + 44 : 0;
    if (over && (over < 0 ? c.top < p.top + 6 : c.bottom > p.bottom - 6)) { pane.scrollTop += Math.max(-14, Math.min(14, over / 3)); raf = requestAnimationFrame(move); }      // (until the end of the list shows)
    const top = Math.min(...mine.map(x => x.r.top)), bot = Math.max(...mine.map(x => x.r.bottom)), high = bot - top + 4, far = y - y0 + pane.scrollTop - s0;
    const up = Math.min(top, ...others.map(x => x.r.top)) - top - 10, down = Math.max(bot, ...others.map(x => x.r.bottom)) - bot + 10, dy = Math.max(up, Math.min(down, far)); past = far < up - 12 ? 1 : far > down + 12 ? -1 : 0; to = at;
    for (const x of others) {
      const mid = (x.r.top + x.r.bottom) / 2, q = x.at > at && top + dy < mid ? 1 : x.at < at && bot + dy > mid ? -1 : 0; to += q * x.n;
      for (const el of x.els) el.style.transform = q ? `translateY(${q * high}px)` : '';
    }
    for (const x of mine) x.el.style.transform = `translateY(${dy}px)`;
  };
  const go = e => { if (e.pointerId !== e0.pointerId) return; y = e.clientY; if (!on) { if (Math.abs(y - y0) < 5) return; start(); } e.preventDefault(); if (!raf) raf = requestAnimationFrame(move); };
  const end = e => {
    if (e.pointerId !== undefined && e.pointerId !== e0.pointerId) return;
    g.removeEventListener('pointermove', go); for (const t of ['pointerup', 'pointercancel']) g.removeEventListener(t, end); removeEventListener('keydown', esc, true); cancelAnimationFrame(raf); if (!on) return;
    if (raf) { move(); cancelAnimationFrame(raf); }
    document.body.classList.remove('dragging'); cab.classList.remove('drag'); for (const x of all) { x.el.style.transform = ''; x.el.classList.remove('held', 'no'); }
    const now = e.type === 'pointerup' ? moveTo(at, past ? past > 0 ? hi + 1 : lo - 1 : to, n) : null; if (now === null) drawers(); else if (n === 1 && !tools.hidden) near(tools); else if (n === 1) near(rows[now].r);
    setTimeout(() => { g.dragged = false; });
  };
  const esc = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end({ type: 'cancel' }); } };
  g.setPointerCapture(e0.pointerId); g.addEventListener('pointermove', go); for (const t of ['pointerup', 'pointercancel']) g.addEventListener(t, end); addEventListener('keydown', esc, true);
}
// the buttons under the selected drawer
const tools = make('div', 'tools'); tools.id = 'tools'; tools.hidden = true; tools.setAttribute('role', 'group');
for (const [k, t, d] of TOOLS) { const b = button(''); b.dataset.t = k; b.innerHTML = `${svg(d)}<span>${t}</span>`; b.addEventListener('click', () => use(k, b)); tools.append(b); }
// the group that is selected: as one, or by a drawer whose line does not show
const chosen = () => bands.find(b => b.at === whole) || bands.find(b => !isOpen(b) && picked >= b.at && picked < b.at + b.n);
function together(at) { const on = whole === at; picked = scope = -1; whole = on ? -1 : at; stay(bands.find(b => b.at === at).r, drawers); if (!on) near(tools); }
function use(t, b) {
  const L = G.drawers(), g = chosen(), k = g ? g.at : picked, n = g ? g.n : 1, places = L.map((_, j) => j); if (k < 0) return;
  if (t === 'up' || t === 'down') { moveTo(k, k + (t === 'up' ? 1 : -1), n); b.focus({ preventScroll: true }); near(tools); }
  if (t === 'copy') {
    const M = [...L.slice(0, k + 1), fresh(L[k]), ...L.slice(k + 1)], no = L.length >= MOST ? `${MOST} drawers is the most.` : cannot(M); if (no) { tell(no); return; }
    did(() => redo(M, [...places.slice(0, k + 1), k, ...places.slice(k + 1)], k + 1), `Copied ${called(L, k)}. The copy is above it${named(L, k) ? ', without the label' : ''}.`); near(tools);
  }
  if (t === 'set') { if (scope >= 0) { shut(); return; } scope = k; drawers(); if (dset.getBoundingClientRect().bottom > $('panes').getBoundingClientRect().bottom) toView($('panes').clientHeight > 560 ? tools.previousElementSibling : tools, 0.01, true); }
  if (t === 'rm') {
    if (L.length <= n) { tell('A cabinet needs one drawer.'); return; }
    did(() => { picked = whole = scope = -1; redo(L.filter((_, j) => j < k || j >= k + n), places.filter(j => j < k || j >= k + n)); }, `Removed ${n > 1 ? `the ${n} ${LANES[L[k].lane]}` : called(L, k)}.`); $('adddrawer').focus({ preventScroll: true });
  }
}
function strip(L) {
  if (bench) { tools.hidden = true; return; }
  const g = chosen(), k = g ? g.at : picked, n = g ? g.n : 1, b = !g && k >= 0 && inBand(k), show = k >= 0 && k < rows.length; tools.hidden = !show; if (scope >= 0) { scope = show ? k : -1; span = n; } settle(L); if (!show) return;
  const [lo, hi] = Drawers.places(L, k, n), but = t => tools.querySelector(`[data-t=${t}]`), off = (t, x) => { const q = but(t); q.classList.toggle('off', x); if (x) q.setAttribute('aria-disabled', 'true'); else q.removeAttribute('aria-disabled'); };
  tools.setAttribute('aria-label', g ? `The ${n} ${LANES[g.lane]} together` : called(L, k)); tools.classList.toggle('inband', !!b); off('up', k >= hi); off('down', k <= lo); off('rm', L.length <= n); but('copy').hidden = !!g;
  but('set').setAttribute('aria-expanded', String(scope >= 0));
}
// the settings stand right under the drawer or the group they are for, and those of all drawers below the list
const dset = $('dset'), after = (at, el) => { if (at.nextSibling === el) return; const f = document.activeElement; at.after(el); if (el.contains(f)) f.focus({ preventScroll: true }); };
function settle(L) {
  const g = chosen(), one = scope >= 0, r = g ? g.r : picked >= 0 && rows[picked] && rows[picked].r; if (r) after(r, tools);
  after(one ? tools : $('dall'), dset); dset.hidden = false; dset.classList.toggle('one', one); $('dsclose').hidden = !one; $('dsfold').hidden = one; dset.classList.toggle('shut', !one && !unfolded); $('dsfold').textContent = unfolded ? 'Hide' : 'Show'; $('dsfold').setAttribute('aria-expanded', String(unfolded)); $('dall').hidden = !one || L.length <= span; $('dsnote').hidden = one || L.length < 2;
  $('h-dset').textContent = `Settings for ${one ? g ? `the ${g.n} ${LANES[g.lane]}` : cut(called(L, scope), 30) : L.length > 1 ? 'all drawers' : 'the drawer'}`;
}
// on a phone the settings of all drawers are one line until somebody wants them: most people never need them, and the way to the next step is short
let unfolded = !matchMedia('(max-width:600px)').matches;
const unfold = on => { unfolded = on; settle(G.drawers()); };
$('dsfold').addEventListener('click', () => unfold(!unfolded));
function shut() { if (scope < 0) return; scope = -1; stay(tools, drawers); tools.querySelector('[data-t=set]').focus({ preventScroll: true }); near(tools); }
$('dsclose').addEventListener('click', shut);
$('cab').addEventListener('keydown', e => { if (e.key === 'Escape' && scope >= 0 && !e.defaultPrevented) { e.preventDefault(); shut(); } });
$('dall').addEventListener('click', () => { scope = -1; unfolded = true; drawers(); toView(dset, 0, true); $('h-dset').focus({ preventScroll: true }); });
// what is one choice for all drawers says so while the settings of one drawer are open
for (const [q, how] of [['#h-build', 'after'], ['#stopbox .t', 'after'], ['#thinstopbox .t', 'after'], ['#firmbox .t', 'after'], ['#keysbox .t', 'after']]) document.querySelector(q)[how](make('small', 'forall', 'The same for all drawers'));
// the picture opens the drawer that is worked on. For the colors the lowest one: then every front shows
let latest = 0;      // the drawer somebody worked on last
const watch = () => { const g = chosen(), k = tab === 'Colors' ? 0 : tab === 'Bins' && ready && !V('only_bins') && BinsUI.at >= 0 ? BinsUI.at : tab !== 'Drawers' && tab !== 'All' ? null : picked >= 0 ? picked : g ? g.at + g.n - 1 : null; if (k !== null && tab !== 'Colors') latest = k; G.showOpen(k); if (G.on.picked) G.on.picked(); };
// Several thin drawers of one kind above each other are one line, with their number. Their labels stand below it when it is open: by itself up to 3, or as the user left it
const LANES = { pencils: 'pencil drawers', thin_markers: 'thin marker drawers', markers: 'marker drawers', pens: 'pen drawers' }, MOST = Drawers.MOST;
let bands = [], shape = '', opened = {};
const isOpen = g => opened[g.lane] ?? g.n <= 3;
function groupRow(lane) {
  const r = make('div', 'dgroup'), s = make('div', 'stepper'), fold = button('fold'), name = LANES[lane], num = make('input');
  s.setAttribute('role', 'group'); s.setAttribute('aria-label', `Number of ${name}`); num.type = 'number'; num.inputMode = 'numeric'; num.min = 1; num.max = MOST; num.setAttribute('aria-label', `How many ${name}`);
  const b = { r, lane, at: 0, n: 0 }, last = () => b.at + b.n - 1;
  const set = stepper(s, `Number of ${name}`, d => resize(b, b.n + d)); s.querySelector('output').replaceWith(num);
  num.addEventListener('change', () => { const v = Math.round(Number(num.value)); if (v >= 1) resize(b, v); num.value = b.n; });
  num.addEventListener('keydown', e => { if (e.key === 'Enter') num.blur(); });
  fold.addEventListener('click', () => { opened[lane] = !isOpen(b); drawers(); });
  b.g = grip(() => ({ at: b.at, n: b.n }), `the ${name} together`);
  const t = make('div', 'gt'), bar = make('i'), words = make('span'); bar.setAttribute('aria-hidden', 'true'); t.append(bar, words); r.append(t, s, fold, b.g);
  r.addEventListener('click', e => { if (e.target === r || t.contains(e.target)) together(b.at); });
  b.draw = (L, hex, less, more) => {
    const o = isOpen(b), mm = Math.round(Drawers.mm(L[b.at]));
    words.replaceChildren(make('b', '', name[0].toUpperCase() + name.slice(1)), make('small', '', `${mm} mm each`));
    const c = L.slice(b.at, b.at + b.n).map((_, i) => hex(Paint.front(b.at + i), 'body')).reverse(), p = 100 / c.length; bar.style.background = `linear-gradient(${c.map((x, i) => `${x} ${i * p}% ${(i + 1) * p}%`).join(',')})`;
    set('', '', less, more); if (document.activeElement !== num) num.value = b.n;
    fold.textContent = o ? 'Hide' : 'Labels'; fold.setAttribute('aria-expanded', String(o)); fold.setAttribute('aria-label', `${o ? 'Hide' : 'Show'} the labels of the ${b.n} ${name}`);
    r.classList.toggle('sel', chosen() === b);
    b.g.set(L, b.at, b.n); r.classList.toggle('stuck', b.g.hidden);
  };
  return b;
}
// another number of drawers in a group: new ones are like its highest, the highest go first; as many as fit
function resize(b, to) {
  const L = G.drawers(), end = b.at + b.n, was = L.map((_, k) => k), like = fresh(L[end - 1]); let n = Math.min(to, b.n + MOST - L.length);
  const list = n => [...L.slice(0, b.at + Math.min(n, b.n)), ...Array(Math.max(0, n - b.n)).fill(like), ...L.slice(end)];
  while (n > b.n && cannot(list(n))) n--;
  if (n === b.n || n < 1) return;
  if (chosen() === b) whole = b.at; else whole = scope = -1; picked = -1;
  redo(list(n), [...was.slice(0, b.at + Math.min(n, b.n)), ...Array(Math.max(0, n - b.n)).fill(undefined), ...was.slice(end)], undefined, 'n' + b.lane);
  if (n === 1) $('addthin').focus({ preventScroll: true });
}
// puts the lines in order, the top drawer first; only when something moved, so the keyboard stays where it is
function lines(L) {
  const g = Drawers.groups(L);
  if (g.length !== bands.length || g.some((x, i) => bands[i].lane !== L[x.at].lane)) bands = g.map(x => groupRow(L[x.at].lane));
  g.forEach((x, i) => Object.assign(bands[i], x));
  const now = JSON.stringify([L.length, bands.map(b => [b.at, b.n, isOpen(b)])]); if (now === shape && $('cab').children.length) return;
  shape = now; const out = [];
  for (let k = 0; k < L.length;) { const b = bands.find(b => b.at === k); if (!b) { out.push(rows[k].r); k++; continue; } if (isOpen(b)) for (let i = k; i < k + b.n; i++) out.push(rows[i].r); out.push(b.r); k += b.n; }
  const f = document.activeElement; $('cab').replaceChildren(...out.reverse(), tools, ...($('cab').contains(dset) ? [dset] : [])); tools.hidden = true; if (f && f !== document.activeElement && $('cab').contains(f)) f.focus({ preventScroll: true });
}
const inBand = k => bands.find(b => k >= b.at && k < b.at + b.n), every = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// why these drawers cannot be: '' or a sentence
function cannot(L) {
  const get = G.ifSet({ ...S(L), ...(Drawers.thin(L) ? { covered_drawers: true } : {}) }), w = V('grid_width'), d = V('grid_depth'), N = Drawers.NEEDS;
  if (Drawers.thin(L) && (d < N.depth || w < N.width || w > N.most)) return `${L.some(x => x.type === 'thin' && x.low) ? 'This low, a drawer without sliders' : 'A thin drawer'} needs a cabinet ${d < N.depth ? `${N.depth} deep` : `${N.width} to ${N.most} wide`}.`;
  if (G.tooLow(get)) return 'With so few low drawers the cabinet would be too low to hold together.';
  if (!G.fits(get)) { const z = Fit.sizes(get, w, d, L.length, V('bin_units')); return z.one && !Fit.fits(Fit.BEDS[G.state.bed], z.one) ? `A thin drawer prints in one piece, and this size is too big for the ${printer()}.` : `The cabinet is as tall as the ${printer()} can print.`; }
  return '';
}
// low drawers ks without sliders that do not go here, with them: the drawers then, or null if that is not what is wrong
function withSliders(L, ks) { if (!cannot(L) || !ks.some(k => L[k].low && L[k].slides === 'simple')) return null; const M = L.map((d, k) => ks.includes(k) && d.low ? Drawers.slid(d, 'sliders') : d); return cannot(M) ? null : M; }
// why there is no lower one with this bottom, and what there is
function lowestWhy(d, low) {
  if (d.low) return `2 units is the lowest drawer${d.bottom === 'gridfinity' ? ' for bins' : ' with this bottom'}.`; if (d.type === 'thin') return 'A thin drawer cannot be any lower.';
  return `With bins that are part of the bottom, ${Drawers.least(d, low)} is the lowest. With loose bins a drawer can be 3 or 2 units high.`;
}
function drawers() {
  const L = G.drawers(), n = L.length, low = G.lowest(), hold = V('label_holder') && V('label_style') !== 'blank';
  if (rows.length !== n) { rows = L.map((_, k) => drawerRow(k)); bands = []; }
  picked = Math.min(picked, n - 1); if (scope >= n) scope = picked; lines(L);
  // (a group can become part of a larger one, or stop being one)
  if (whole >= 0 && !bands.some(b => b.at === whole)) { const b = inBand(whole); if (!b && scope >= 0 && whole < n) picked = whole; whole = b ? b.at : -1; }
  const hex = (k, w) => Paint.color(G.state.paint, k, w, G.state.bed), lab = w => Paint.groupColor(G.state.paint, 'label', w, G.state.bed), why = new Set(), tall = `The cabinet is as tall as the ${printer()} can print.`;
  $('cab').style.setProperty('--cab', hex('cabinet_top', 'body'));
  const S = shared(L);
  rows.forEach(({ r, i, set, g, o }, k) => {
    const band = inBand(k); r.classList.toggle('inband', !!band); if (band && !isOpen(band)) return;
    const d = L[k], up = onward(L, [k], 1), less = onward(L, [k], -1), more = up.no || '';
    if (more) why.add(more);      // (why it goes no lower is said when somebody tries)
    if (document.activeElement !== i) i.value = d.text;
    i.style.visibility = hold ? '' : 'hidden';
    set(d.type === 'bins' ? String(d.u) : d.low ? String(d.low) : d.type, `${Math.round(Drawers.mm(d))} mm`, less.no && less, more);
    g.set(L, k, 1); { const l = Shared.only(S, k); o.hidden = !l.length; if (l.length) { o.title = Shared.say(l); o.setAttribute('aria-label', o.title); } }
    r.style.minHeight = `${40 + Drawers.mm(d) * 4 / 7}px`; r.classList.toggle('sel', k === picked);
    const body = hex(Paint.front(k), 'body');
    r.style.setProperty('--b', body); r.style.setProperty('--t', Paint.contrast(body, '#ffffff') > Paint.contrast(body, '#000000') ? '#fff' : '#000');
    r.style.setProperty('--lb', lab('body')); r.style.setProperty('--lt', lab('text'));
  });
  const full = l => l.length > MOST ? `${MOST} drawers is the most.` : cannot(l), add = full([...L, another(L)]), slim = full([...L, pencils(L)]);
  for (const b of bands) { const more = full([...L.slice(0, b.at + b.n), fresh(L[b.at]), ...L.slice(b.at + b.n)]); if (more) why.add(more); b.draw(L, hex, '', more); }
  $('adddrawer').disabled = !!add; $('addthin').disabled = !!slim;
  // why one cannot be added stands right under the two buttons
  const room = new Set(); if (add === tall) { room.add(slim ? `There is no room for another drawer: the ${printer()} cannot print the cabinet any taller. Make a drawer lower, or remove one.` : `Only a pencil drawer still fits: the ${printer()} cannot print the cabinet much taller.`); why.delete(tall); } else if (add) room.add(add);
  if (slim && slim !== tall) room.add(slim);
  $('addwhy').textContent = [...room].join(' ');
  $('drawerwhy').textContent = [left, ...why].filter(t => t && !room.has(t)).join(' ');
  strip(L); watch();
  const b = L.filter(d => d.type === 'bins'); $('samesize').hidden = !b.length || b.every(d => d.u === b[0].u);
  settings(L);
}
// a new drawer: like the highest one of its kind
const another = L => { const b = L.filter(d => d.type === 'bins').pop(); return b ? { ...fresh(b), things: [], bottom: b.bottom === 'things' ? 'gridfinity' : b.bottom } : { ...fresh(L[0]), type: 'bins', v: V('bin_units'), u: V('bin_units'), slides: 'sliders', bottom: 'gridfinity', lane: '', layout: [], pull: V('handle_style'), wish: V('handle_style') }; };
const pencils = L => { const t = L.filter(d => d.type === 'thin').pop(); return t ? fresh(t) : Drawers.resize({ ...fresh(L[0]), bottom: 'pencils', lane: 'pencils', layout: [] }, Drawers.ONE); };
// (the settings of the drawer that was selected before close: the line that was touched stays under the finger)
function select(k) { if (k === picked) return; picked = k; whole = scope = -1; const b = inBand(k); stay(b && !isOpen(b) ? b.r : rows[k].r, drawers); }
for (const [id, f] of [['adddrawer', another], ['addthin', pencils]]) $(id).addEventListener('click', () => { const L = G.drawers(); redo([...L, f(L)], L.map((_, k) => k), L.length); });
$('samesize').addEventListener('click', () => { const L = G.drawers(), b = L.filter(d => d.type === 'bins'), all = x => L.map(d => d.type === 'bins' ? Drawers.resize(d, x) : d), low = G.lowest(); let x = Math.max(low, Math.round(b.reduce((a, d) => a + d.u, 0) / b.length)); while (x > low && cannot(all(x))) x--; G.setMany(S(all(x))); });

// ---------------------------------------------------------------- drawer settings: of all drawers or of one. Bottom, slides and handle do not depend on each other
const KIND = { gridfinity: 'Gridfinity', flat: 'Flat', lanes: 'Pencils and pens', dividers: 'Compartments' };
const mine = L => many ? many.filter(k => k < L.length) : L.map((_, k) => k).filter(k => scope < 0 || k >= scope && k < scope + span), plain = L => mine(L).filter(k => L[k].type === 'bins');
const alike = (L, ks, f) => { const v = new Set(ks.map(k => f(L[k]))); return v.size === 1 ? [...v][0] : ''; };
function change(ks, f, tag) { const L = G.drawers(); stay(dset, () => redo(L.map((d, k) => ks.includes(k) ? f(d) : d), L.map((_, k) => k), picked < 0 ? undefined : picked, tag)); }
// a bottom for the drawers shown. Low drawers keep their height with squares, a flat bottom and compartments. Thin and slim ones can only have lanes: with another bottom one becomes an ordinary drawer.
// For all drawers at once those three stay as they are, unless there are no others
function setBottom(b) {
  const L = G.drawers(), lane = Drawers.isLane(b), usual = () => Bottoms.usual(V('grid_width'), V('grid_depth')), all = plain(L), keeps = d => d.low && Drawers.LOW_BOTTOMS.includes(b);
  const ks = scope >= 0 || many || lane && !all.length ? mine(L) : all.length ? all : mine(L).filter(k => keeps(L[k])), up = ks.filter(k => L[k].low && lane), said = [];
  change(ks, d => ({ ...(!keeps(d) && (d.low || d.type !== 'bins' && !lane || d.type === 'slim' && !Drawers.SLIMS.includes(b)) ? Drawers.resize(d, G.lowest()) : d), bottom: b, lane: lane ? b : '', layout: b === 'dividers' ? d.layout.length ? d.layout : usual() : [] }));
  if (up.length) said.push(`Lanes do not go into a low drawer, so ${up.length > 1 ? 'these are' : 'it is'} ${7 * G.lowest()} mm high now.`);
  if (b !== 'gridfinity' && ks.some(k => L[k].things.length)) said.push('The bins of that drawer are gone with its squares.');
  if (said.length) tell(said.join(' '), true);
  if (lane && !$('thinner').hidden) $('thinner').scrollIntoView({ block: 'nearest' });
}
const layoutNow = () => { const L = G.drawers(), d = L[mine(L).find(k => L[k].bottom === 'dividers')], u = Bottoms.usual(V('grid_width'), V('grid_depth')); return d && d.layout.length ? d.layout : u; };
const setLayout = l => change(mine(G.drawers()).filter(k => G.drawers()[k].bottom === 'dividers'), d => ({ ...d, layout: l }));
let editor = null;
const edit = () => editor ? editor.draw() : editor = BottomEditor($('comped'), { get w() { return V('grid_width'); }, get d() { return V('grid_depth'); }, get: layoutNow, set: setLayout });
const press = (id, list, on, f) => {          // a row of choices; the buttons stay, so the keyboard stays on them
  const el = $(id), key = JSON.stringify(list); if (el.dataset.key !== key) { el.dataset.key = key; el.replaceChildren(...list.map(([v, html]) => { const b = button(''); b.innerHTML = html; b.dataset.v = v; b.addEventListener('click', () => { if (b.why) tell(b.why); else el.go(v); }); return b; })); }
  el.go = f; mark(id, String(on));
};
const setHeight = stepper($('dheight'), 'Height', d => { const L = G.drawers(), ks = mine(L), r = onward(L, ks, d); if (!r.no) stay(dset, () => resized(r.M, ks, M => redo(M, M.map((_, j) => j), alone(ks), 'h' + ks.join()))); }, t => typeIn(mine(G.drawers()), t));
// ---- a setting that one drawer has and the others do not (shared.js): an orange dot under its name. A tap on it offers the way back, or the same for all
const shared = L => Shared.drawers(L, G.state.paint, G.state.bed, { drawer_slides: V('drawer_slides'), handle_style: V('handle_style'), label_holder: V('label_holder') }), alone1 = () => scope >= 0 || !!many;
const valueOf = (n, L, k) => n === 'color' ? Paint.filament(G.state.paint, Paint.front(k), 'body', G.state.bed) : n === 'label' ? labelOf(k, 'body') + '\n' + labelOf(k, 'text') : n === 'pull' ? L[k].wish : L[k][n];
const labelOf = (k, w) => Paint.filament(G.state.paint, Paint.label(k), w, G.state.bed);
// one filament for the labels of these drawers, or for the words on them. For all drawers it is kept once
function inkLabels(ks, w, c) {
  for (const k of ks) G.slot('piece', Paint.label(k), w, null);
  if (ks.length === G.drawers().length) { G.slot('piece', 'labels', w, null); G.slot('group', 'label', w, null); if (c && Paint.filament(G.state.paint, 'labels', w, G.state.bed) !== c) G.slot('group', 'label', w, c); } else for (const k of ks) if (c && labelOf(k, w) !== c) G.slot('piece', Paint.label(k), w, c);
}
// (all of them: the whole drawers, not only their fronts, and kept once)
const WHOLE = { scope: 'group', k: 'drawer', what: 'body' };
function give(n, v, ks, text) {
  const L = G.drawers(); let to = ks;
  if (n === 'color' && ks.length === L.length) { Colors.give(WHOLE, v); return; }
  if (n === 'color') { for (const k of ks) { G.slot('piece', Paint.front(k), 'body', null); if (valueOf(n, L, k) !== v) G.slot('piece', Paint.front(k), 'body', v); } G.repaint(); G.save(); drawers(); }
  else if (n === 'label') { v.split('\n').forEach((c, i) => inkLabels(ks, i ? 'text' : 'body', c)); G.repaint(); G.save(); drawers(); }
  else if (n === 'slides') { const no = cannot(L.map((d, k) => ks.includes(k) ? Drawers.slid(d, v) : d)); if (no) { tell(no); return; } change(ks, d => Drawers.slid(d, v)); }
  else { to = ks.filter(k => v !== 'flip_pull' || Fit.flipFits(V, k)); if (!to.length) { tell(foldWhy(L, ks)); return; } change(ks, d => ({ ...d, pull: v, wish: v })); }
  tell(text + ownFront(n, to) + (to.length < ks.length ? ` ${ks.length - to.length === 1 ? 'One is' : `${ks.length - to.length} are`} too low for a fold-out handle.` : ''), true);
}
// (el: the small words under the name of the setting; text: what they say when nothing differs; loud: more important than the dot's own words)
// (the closed section says that something in it is only here)
const oddLabel = () => { const L = G.drawers(), k = scope; return !many && k >= 0 && k < L.length && shared(L).label.odd.includes(k); };
function odd1(el, n, L, ks, text, loud) {
  const S = shared(L)[n], one = alone1(), odd = one ? ks.length && ks.every(k => S.odd.includes(k)) ? ks : [] : S.odd; let b = el.querySelector('button.only');
  if (!odd.length) { if (b || el.textContent !== text) el.textContent = text; return; }
  if (!b) { b = button('only'); b.append(make('i', 'odd'), make('span')); b.setAttribute('aria-haspopup', 'menu'); b.addEventListener('click', () => b.go()); el.replaceChildren(b); }
  const v = valueOf(n, L, odd[0]), who = odd.length > 1 ? `${odd.length} drawers` : cap(called(L, odd[0])), rest = Shared.word(n, S.value); b.lastChild.textContent = loud && one ? loud.split(' ', loud.startsWith('Too') ? 2 : 1).join(' ') + ' here' : (one ? odd.length > 1 ? 'Only these' : 'Only here' : `${odd.length} different`);
  b.title = one ? `${loud ? `${loud}. ` : ''}The others: ${rest}` : odd.map(k => `${cap(called(L, k))}: ${Shared.word(n, valueOf(n, L, k))}`).join('\n'); b.setAttribute('aria-label', one ? `${loud ? `${loud}. ` : ''}Only here: ${Shared.word(n, v)}. The other drawers: ${rest}. What to do` : `${who} different from the others. Which`);
  b.go = () => Workspace.menu(one ? [{ t: 'Same as the others', sub: rest, icon: BACK, f: () => give(n, S.value, odd, `${who} ${odd.length > 1 ? 'are' : 'is'} like the others again.`) }, { t: 'Give it to all drawers', sub: Shared.word(n, v), icon: ALL, f: () => give(n, v, S.ks, `All drawers: ${Shared.word(n, v)}.`) }] :
    [...odd.map(k => ({ t: cap(called(L, k)), sub: Shared.word(n, valueOf(n, L, k)), icon: ONE, f: () => { if (bench) Workspace.select({ type: 'drawer', id: Project.now.active, k }); else { shut(); select(k); use('set'); } } })), { t: 'The same for all', sub: rest, icon: BACK, f: () => give(n, S.value, odd, `All drawers: ${rest}.`) }], b, one ? '' : 'Different from the others');
}
const cap = t => t.charAt(0).toUpperCase() + t.slice(1), BACK = '<path d="M9 7H4V2M4.500 7a8.500 8.500 0 1 1-1 7"/>', ALL = '<path d="M4 4h16v4H4zM4 10h16v4H4zM4 16h16v4H4z"/>', ONE = '<path d="M3 7h18v10H3zM9.500 12h5"/>';
// after a change to one drawer: what it has now, and the same for all of them one tap away
const ownFront = (n, ks) => { const l = n === 'pull' ? G.drawers().filter((d, k) => ks.includes(k) && d.apart === 'pull') : []; return !l.length ? '' : l.length < 2 ? ' That needs a separate front.' : ` ${l.length} get a separate front for it.`; };      // (a drawer that would be in one piece)
function offer(n, ks, v) {
  if (!alone1() || !ks.length) return; const L = G.drawers(), S = shared(L)[n]; if (ks.some(k => valueOf(n, L, k) !== v) || !ks.every(k => S.odd.includes(k))) return;
  tell(`${ks.length > 1 ? `${ks.length} drawers: ${Shared.word(n, v)}` : `${cap(called(L, ks[0]))} ${Shared.has(n, v)} now`}.${ownFront(n, ks)}`, true, ['All drawers', () => give(n, v, S.ks, `All drawers: ${Shared.word(n, v)}.`)]);
}
// why the fold-out handle does not go on these drawers
const foldWhy = (L, ks) => `The fold-out handle needs ${V('grid_width') < 3 ? 'a width of 3 or more' : `drawers of 5 or higher${ks.some(k => k && L[k].made) ? ', or of 4 all in one piece' : ''}`}.`;
// ---- height, sliders, handle and color of one drawer for others. Lanes and squares need other heights: then the height stays
const looksOf = k => { const L = G.drawers(), d = L[k]; return { v: d.v, slides: d.slides, pull: d.type === 'bins' ? d.wish : '', lane: !!d.lane, color: valueOf('color', L, k), name: cap(called(L, k)) }; };
function giveLooks(o, ks) {
  const L = G.drawers(), kept = ks.filter(k => !!L[k].lane !== o.lane), M = L.map((d, k) => { if (!ks.includes(k)) return d; let x = kept.includes(k) ? d : Drawers.resize(d, o.v); if (x.v !== Drawers.SLIM) x = Drawers.slid(x, o.slides); return o.pull && x.type === 'bins' ? { ...x, pull: o.pull, wish: o.pull } : x; }), no = cannot(M); if (no) { tell(no); return false; }
  G.within('looks'); resized(M, ks, N => redo(N, N.map((_, j) => j), alone(ks))); const now = mine(G.drawers()); for (const k of now.length === ks.length ? now : ks) Colors.put('piece', Paint.front(k), 'body', o.color); G.repaint(); G.save(); G.within(null); drawers();
  tell(`${ks.length > 1 ? `${ks.length} drawers have` : `${cap(called(L, ks[0]))} has`} the settings of ${o.name} now.${kept.length ? ' The height stays: they hold different things.' : ''}`, true); return true;
}
const setSlides = v => { const L = G.drawers(), l = mine(L), ks = l.filter(k => L[k].v !== Drawers.SLIM), M = L.map((d, k) => ks.includes(k) ? Drawers.slid(d, v) : d), no = cannot(M); if (no) tell(no); else { change(ks, d => Drawers.slid(d, v)); offer('slides', ks, v); } };
// a choice in a row that does not go now stays there, gray, and says why when it is tapped
const shut1 = (b, why) => { b.why = why; b.classList.toggle('off', !!why); if (why) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); };
$('stop').addEventListener('change', () => G.setMany({ simple_stop: $('stop').checked }));
for (const [id, name] of [['keys', 'one_layer_keys'], ['thinstop', 'one_layer_stop'], ['firm', 'firm_corners']]) $(id).addEventListener('change', () => G.setMany({ [name]: $(id).checked }));
const counts = [['Side by side', 0], ['Front to back', 1]].map(([t, a]) => {
  const box = make('div', 'num'), s = make('div', 'stepper'), h = make('span'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', t); h.append(make('b', '', t)); box.append(h, s); $('compcount').append(box);
  const to = f => { const W = V('grid_width') * 42, D = V('grid_depth') * 42, l = layoutNow(), z = Bottoms.shape(l, W, D), n = Math.max(1, Math.min(Bottoms.most(a ? D : W), f(a ? z.ny : z.nx))); setLayout(Bottoms.parts(l, a, n, W, D)); return n; };
  return stepper(s, t, d => to(n => n + d), x => { const r = read(x); if (!r || !r.n) return 'Type a number, for example 3.'; const n = to(() => Math.round(r.n)); return n === Math.round(r.n) ? '' : `${n} is the most that has room here.`; });
});
// what a low drawer's floor holds. One with squares always has the same thickness, a flat one gets thicker with the weight, up to this (fit.js: lowMost)
const lowMost = d => { const kg = Fit.lowMost(d, V('grid_width'), V('grid_depth')); return `At this size it holds about ${kg} kg (${Math.round(kg * 2.2)} lb).`; };
function settings(L) {
  const n = L.length, ks = mine(L), bins = plain(L), look = scope < 0 && bins.length ? bins : ks, W = V('grid_width') * 42, D = V('grid_depth') * 42, one = scope >= 0 && span === 1 ? L[scope] : null;

  // bottom
  const b = alike(L, look, d => d.bottom), lane = Drawers.isLane(b), mix = !b && alike(L, look, d => !!d.lane) === true;
  press('bkinds', Object.entries(KIND).map(([v, t]) => [v, BottomEditor.pic(v) + t]), lane || mix ? 'lanes' : b, v => setBottom(v === 'lanes' ? lane ? b : 'pencils' : v));
  $('lanekinds').hidden = !lane && !mix;
  if (lane || mix) press('lanekinds', ['pencils', 'pens', 'thin_markers', 'markers'].map(v => { const m = Drawers.lanes({ ...L[look[0]], bottom: v, lane: v, type: L[look[0]].type === 'slim' && v === 'pens' ? 'bins' : L[look[0]].type }, V('grid_width')); return [v, `${Bottoms.LANES[v].name}<small>${m} lanes</small>`]; }), b, setBottom);
  const long = lane && !Bottoms.longEnough(b, V('grid_depth')), others = scope < 0 && !many && bins.length && bins.length < n ? ' Thin, slim and low drawers keep their bottoms. To change one, tap it and then Settings.' : '';
  const lowToo = one && one.low ? `${V('covered_drawers') ? ' The floor of the drawer above is its lid.' : ''} ${lowMost(one)}` : '';
  $('bottomnote').textContent = (b === 'things' ? 'The bins are part of the bottom. Another choice here takes them out.' : !b && !mix ? 'Your drawers have different bottoms. A choice here changes all of them.' : b === 'gridfinity' ? one && one.low ? `For Gridfinity bins of ${one.low} units (${7 * one.low} mm and the rim). ${V('covered_drawers') ? `The floor of the drawer above is their lid: it lies ${V('cover_gap')} mm over them, so beads and screws stay in their bins. Only flat washers thinner than that can slip through.${one.type === 'slim' && scope === n - 1 ? ' As the highest drawer with sliders it has 4 mm there, so choose no sliders for the highest one, or put another drawer above it.' : ''}` : 'With covered drawers the floor of the drawer above would be their lid.'}${V('drawer_lock') !== 'none' ? ' The lock holds it too (not printed yet).' : ''} ${lowMost(one)}` : '' : b === 'flat' ? `Smooth and closed. Needs no bins${one && one.low ? '.' : ', but takes a little more filament than an open Gridfinity bottom.'}${lowToo}` : b === 'dividers' ? lowToo.trim() :
    `Each lane holds ${b === 'pencils' || mix ? 'a pencil' : b === 'pens' ? 'a pen' : 'a marker'}${lane ? `, up to ${Bottoms.LANES[b].d} mm thick` : ''}.${long ? b === 'pencils' ? ` New pencils are up to ${Bottoms.LANES.pencils.long} mm long. This drawer is ${D} mm deep, so choose a depth of 5 for them.` : ` Many are longer than this drawer (${D} mm).` : ''}`) + others;
  // one layer of pencils in a higher drawer wastes its height
  const waste = look.filter(k => L[k].lane && L[k].type === 'bins'), t = $('thinner'); t.hidden = !waste.length;
  if (waste.length) {
    const as = v => L.map((d, k) => waste.includes(k) ? Drawers.resize(d, v) : d), many = waste.length > 1, why = cannot(as(Drawers.ONE)), slim = why && waste.every(k => Drawers.SLIMS.includes(L[k].lane)) && !cannot(as(Drawers.SLIM)), v = slim ? Drawers.SLIM : Drawers.ONE;
    const now = Math.round(Math.max(...waste.map(k => Drawers.mm(L[k])))), to = Math.round(Math.max(...waste.map(k => slim ? 24.2 : Drawers.THIN[L[k].lane].h)));
    t.querySelector('span').textContent = `The lanes hold one layer, and ${many ? 'these drawers are up to' : 'this drawer is'} ${now} mm high. ${why && !slim ? `A thin one of ${to} mm would do. ${why}` : `${to} mm is enough.`}`;
    const go = t.querySelector('button'); go.hidden = !!why && !slim; go.textContent = `Make ${many ? 'them' : 'it'} ${slim ? 'slim' : 'thin'}: ${to} mm`; go.onclick = () => change(waste, d => Drawers.resize(d, v));
  }
  $('comps').hidden = b !== 'dividers';
  if (b === 'dividers') {
    const z = Bottoms.shape(layoutNow(), W, D); [[z.nx, W], [z.ny, D]].forEach(([m, len], a) => counts[a](String(m), a ? 'deep' : 'across', m < 2 ? 'One is the least' : '', m >= Bottoms.most(len) ? 'No room for more' : ''));
    edit(); $('comprooms').textContent = `${z.rooms} ${z.rooms === 1 ? 'compartment' : 'compartments'}. Sizes in mm.${scope < 0 && new Set(look.map(k => JSON.stringify(L[k].layout))).size > 1 ? ' Your drawers have different compartments: a change here makes them all like this one.' : ''}`;
  }
  // slides
  const slide = alike(L, look, d => d.slides), slimOnly = look.every(k => L[k].v === Drawers.SLIM), thin = look.every(k => L[k].type === 'thin' && !L[k].low), low = look.every(k => L[k].low);
    press('slidecards', [['sliders', 'With sliders'], ['simple', 'Simple']], alone1() ? slide : shared(L).slides.value, setSlides); shut1($('slidecards').children[1], slimOnly ? 'A slim drawer always has sliders.' : ''); const deep = V('grid_depth');
  const heavy = slide === 'simple' && ks.map(k => Drawers.strain(L[k], G.state.load)).filter(Boolean).sort().pop();
  const load = heavy ? heavy === 'warn' ? 'Too weak for heavy things' : 'Stiff with heavy things' : ''; odd1($('slidesay'), 'slides', L, ks, load || (!slide ? 'Mixed' : slide === 'sliders' ? 'Opens fully' : thin && !V('one_layer_stop') ? 'Slides right out' : thin ? 'No sliders' : deep <= (low ? 3 : 2) ? 'Opens over half' : 'Opens two thirds'), load);
  $('slidenote').textContent = slimOnly ? 'A slim drawer always has sliders.' : !slide ? 'Some drawers have sliders, some do not. A choice here changes all of them.' :
    slide === 'sliders' ? `With sliders: the drawer opens all the way, so you reach everything, and it stays strong while it is open.${thin ? ' It has a few lanes less than without them.' : ''}` :
    low ? `Simple, no sliders: one single part, and 4 mm lower than with sliders. It opens ${V('grid_depth') <= 3 ? 'a bit more than half' : 'about two thirds'} of the way.` :
    thin ? `Simple, no sliders: one single part. ${V('one_layer_stop') ? 'It comes out when you want it to, so' : 'It slides right out, so'} you can put the whole drawer on the table.` :
    `Simple, no sliders: fewer parts and faster to print. It opens ${V('grid_depth') <= 2 ? 'a bit more than half' : 'about two thirds'} of the way, so things at the back are harder to reach. Best for light things.`;
  const pads = look.some(k => L[k].low && L[k].slides === 'simple'), higher = look.some(k => L[k].type === 'bins' && L[k].slides === 'simple');
  $('stopbox').hidden = !pads && !higher; $('stop').checked = !!V('simple_stop');
  $('stopnote').textContent = `To take it out, squeeze the pads on its two sides and pull.${pads ? ' Print the cabinet walls with the same choice.' : ''}`;
  $('thinstopbox').querySelector('.t').firstChild.data = $('stopbox').hidden ? 'Stop before it falls out (recommended)' : 'Thin drawers: stop before it falls out (recommended)';
  // what is not test-printed yet, for the drawers that can have it (one setting for all of them)
  const thins = ks.filter(k => L[k].type === 'thin'), tick = (id, show, name, no, text) => { $(id + 'box').hidden = !show; $(id).disabled = !!no; $(id).checked = !no && !!V(name); $(id + 'note').textContent = no || text; };
  tick('keys', thins.some(k => L[k].lane === 'pencils'), 'one_layer_keys', V('one_layer_groove') !== 'round' ? 'Only in round grooves. You have ridges, under All settings.' : '',
    `Push a flap up from below, and that pencil rises.${thins.some(k => L[k].lane !== 'pencils') ? ' Only pencil drawers get them.' : ''}`);
  const thinSimple = L.filter(d => d.type === 'thin' && d.slides === 'simple' && !d.low), stopped = thinSimple[0] && ['pencils', 'pens', 'thin_markers', 'markers'].filter(v => thinSimple.some(d => d.lane === v)).map(v => [false, true].map(stop => Drawers.lanes({ ...thinSimple.find(d => d.lane === v), stop }, V('grid_width'))));
  tick('thinstop', thins.some(k => L[k].slides === 'simple' && !L[k].low), 'one_layer_stop', '',
    `To take it out, squeeze the pads on its two sides and pull.${stopped ? ` ${stopped.map(x => x[1] === x[0] ? `${x[1]} lanes, as many as without it` : `${x[1]} lanes, ${x[0]} without it`).join('; ')}.` : ''} Print the cabinet walls with the same choice.`);
  const fives = look.filter(k => L[k].type === 'bins' && !L[k].made);
  tick('firm', fives.length, 'firm_corners', '', 'Tighter upper corners, and no side can go on the wrong way. These parts do not mix with ones printed without it.');
  // how a simple drawer is made. Shown as soon as the model has the setting
  const plainOnes = look.filter(k => L[k].made), made = V('simple_drawer_build');
  $('buildbox').hidden = !plainOnes.length || !made;
  if (plainOnes.length && made) {
    // which of them can be in one piece: the model decides drawer by drawer (drawers.js: apart)
    const big = !Drawers.makes(V, s => Fit.fits(Fit.BEDS[G.state.bed], s), 'one_piece'), why = new Set(plainOnes.map(k => Drawers.apart(V, k, L[k].u, L[k].wish))), can = !big && why.has(''), way = can ? made : 'body_front', folds = plainOnes.some(k => L[k].made === 'one_piece' && L[k].pull === 'flip_pull');
    const say = [why.has('lowest') && ' The lowest drawer always gets a separate front, because the cabinet\'s lower joint needs the room.', why.has('pull') && ` Standard needs a separate front.${can ? '' : ' With Folds out or None as the handle it can be one piece.'}`, why.has('fold') && ' The fold-out handle has no room here, so it is the standard one, on a separate front.'].filter(Boolean).join('');
    press('buildseg', [['body_front', 'Body and front'], ['one_piece', 'All in one piece']], way, v => G.setMany({ simple_drawer_build: v }));
    shut1($('buildseg').children[1], can ? '' : big ? `All in one piece it is too big for the ${printer()} at this size.` : say.trim());
    $('buildnote').textContent = way === 'one_piece' ? `${folds ? 'One part; only the handle clicks in.' : 'One single part, nothing to put together.'}${say}` :
      `Two parts: the front clicks on. It can have its own color and any handle.${big ? ` All in one piece it is too big for the ${printer()} at this size.` : can ? '' : say}`;
  }
  // handle. A drawer with only one says which
  const own = bins, other = ks.filter(k => !own.includes(k)), pull = own.length ? alike(L, own, d => alone1() ? d.pull : d.wish) : '', fell = own.filter(k => L[k].fell).length, flat = ks.filter(k => L[k].type === 'thin' && !L[k].low), wide = V('grid_width') >= 4, way = V('one_layer_pull');
  press('handlecards', [['flip_pull', 'Folds out'], ['original', 'Standard'], ['none', 'None']], pull || (alone1() ? '' : shared(L).pull.value), v => { const ks = plain(G.drawers()); change(ks, d => ({ ...d, pull: v, wish: v })); offer('pull', ks, v); }); $('handlecards').hidden = !own.length;
  shut1($('handlecards').children[0], own.some(k => Fit.flipFits(V, k, L)) ? '' : foldWhy(L, own));
  press('thinpullseg', [['columns', 'Left, middle, right'], ['push_button', wide ? 'Push button' : 'Middle grip']], way, v => G.setMany({ one_layer_pull: v })); $('thinpullseg').hidden = !flat.length || own.length > 0;
  $('thinpullnote').textContent = !flat.length || own.length ? '' : `Handles of thin drawers: ${way === 'columns' ? 'they take turns, so there is room for your fingers.' : wide ? 'every drawer has the same one in the middle. Press the button beside it, and an arm swings out to pull.' : 'every drawer has the same small grip in the middle. The push button needs a width of 4 or more.'}`;
  const first = L[other[0]], only = $('ownpull'); only.hidden = own.length > 0 || flat.length > 0; only.textContent = only.hidden ? '' : first.slides === 'sliders' ? 'Built in, beside the label' : 'Built in, one part with the drawer';
  odd1($('pullsay'), 'pull', L, own, own.length ? !pull ? 'Mixed' : !fell ? '' : fell < own.length ? 'Where it fits' : 'No room to fold out' : flat.length ? 'All thin drawers' : '');
  // height
  const tall = new Set(ks.map(k => L[k].v)), h0 = L[ks[0]], less = onward(L, ks, -1), more = onward(L, ks, 1), mm = `${Math.round(Drawers.mm(h0))} mm`;
  setHeight(tall.size > 1 ? 'Different' : h0.type === 'bins' ? String(h0.u) : h0.low ? String(h0.low) : h0.type === 'slim' ? 'Slim' : 'Thin', tall.size > 1 ? 'heights' : mm, less.no && less, more.no && more); $('heightsay').textContent = ks.every(k => L[k].type === 'bins' || L[k].low) ? 'Steps of 7 mm' : ''; front();
  strain(L); Experimental.drawers(L, look, ks);
}
// ---- the color of the fronts: the ones in use already are one tap away, all others behind the button
function usedNow(ks) { const out = [], P = G.state.paint, seen = new Set(), add = f => { if (f && !seen.has(f.code) && f.family !== 'TPU') { seen.add(f.code); out.push(f); } }; for (const k of ks) add(Filaments.get(Paint.filament(P, Paint.front(k), 'body', G.state.bed))); for (const s of Paint.GROUPS) if (['drawer', 'cabinet'].includes(s.k)) add(Filaments.get(Paint.groupFilament(P, s.k, 'body', G.state.bed))); return out; }
const HANDY = ['10100', '10101', '10200', '10300', '10400', '10501', '10603', '10601', '10700', '10204', '10800'];
function dots(el, list, now, take, more) {
  const key = JSON.stringify([list.map(f => f.code), now]); el.take = take; el.more = more; if (el.dataset.key === key) return; el.dataset.key = key; const at = [...el.children].indexOf(document.activeElement);
  el.replaceChildren(...list.map(f => { const b = button('quick'); b.addEventListener('click', () => el.take(f.code)); b.append(Colors.dot(f)); b.title = f.name; b.setAttribute('aria-label', f.name); b.setAttribute('aria-pressed', String(f.code === now)); return b; }), (() => { const b = button('quickmore', 'More colors'); b.addEventListener('click', () => el.more()); return b; })()); if (at >= 0 && el.children[at]) el.children[at].focus({ preventScroll: true });
}
const rowsOf = {};         // (the dots stay where they are while one tries them)
function handy(name, ks, most) {
  const of = JSON.stringify([name, ks, G.state.bed, G.design && G.state.id]), used = [...(['body', 'text'].includes(name) ? [...new Set(ks.concat(G.drawers().map((_, k) => k)).map(k => labelOf(k, name)))].map(c => Filaments.get(c)) : []), ...usedNow(ks)], was = rowsOf[name]; if (was && was.of === of && (name === 'front' || name === 'bins' || was.l.slice(0, 2).includes(used[0])) && used.slice(0, most).every(f => was.l.some(x => x.code === f.code))) return was.l;
  const seen = new Set(), l = []; for (const f of [...used, ...HANDY.map(c => Filaments.get(Filaments.other(G.state.bed) ? Filaments.start(c, G.state.bed) : c))]) if (f && !seen.has(f.code) && l.length < most) { seen.add(f.code); l.push(f); } rowsOf[name] = { of, l }; return l;
}
function front() {
  const L = G.drawers(), ks = mine(L), now = new Set(ks.map(k => Paint.filament(G.state.paint, Paint.front(k), 'body', G.state.bed))), code = now.size === 1 ? [...now][0] : '', each = ks.map(k => ({ scope: 'piece', k: Paint.front(k), what: 'body', name: 'Drawer front' })), f = code && Filaments.get(code), all = ks.length === L.length; if (!each.length) return;
  dots($('frontdots'), handy('front', ks, 4), code || (alone1() ? '' : shared(L).color.value), c => { if (all) { Colors.give(WHOLE, c); return; } for (const x of each) Colors.put('piece', x.k, 'body', c); G.repaint(); G.save(); front(); offer('color', ks, c); }, () => Colors.pick(all ? { ...WHOLE, id: 'frontdots', name: 'Drawers' } : { ...each[0], id: 'frontdots', name: ks.length > 1 ? 'Drawer fronts' : `Front of ${called(L, ks[0])}`, each })); odd1($('frontsay'), 'color', L, ks, f ? f.name : 'Mixed');
  // the label, and the words on it
  const on = !!V('label_holder'), words = on && V('label_style') === 'raised'; $('row-label').hidden = !on; $('row-words').hidden = !words; $('dmoreodd').hidden = !on || !oddLabel(); if (!on) return;
  for (const [w, id, say] of [['body', 'labeldots', 'labelsay'], ['text', 'worddots', 'wordsay']]) {
    const now = new Set(ks.map(k => labelOf(k, w))), c = now.size === 1 ? [...now][0] : '', put = c => { inkLabels(ks, w, c); G.repaint(); G.save(); front(); if (w === 'text' && c && labelOf(ks[0], w) !== c) tell(`${Filaments.get(c).name} would hardly show on this label. The words are ${Filaments.get(labelOf(ks[0], w)).name}.`, true); else if (c && all && ks.length > 1) tell(`${w === 'text' ? 'The words on all labels' : 'All labels'} are ${Filaments.get(c).name} now.`, true); else if (c) offer('label', ks, valueOf('label', L, ks[0])); };
    dots($(id), handy(w, ks, 3), c, put, () => Colors.pick({ scope: 'piece', k: Paint.label(ks[0]), what: w, id, set: put, each: ks.map(k => ({ k: Paint.label(k) })), name: all && ks.length > 1 ? w === 'text' ? 'Words on all labels' : 'All labels' : ks.length > 1 ? 'Drawer labels' : `Label of ${called(L, ks[0])}`}));
    const t = c ? Filaments.get(c).name : 'Mixed'; if (w === 'body') odd1($(say), 'label', L, ks, t); else $(say).textContent = t;
  }
}
// heavy things in a drawer without sliders. Shown beside the weight, beside the choice of slides and before printing
const STRAIN = { warn: 'These things are too heavy for a simple drawer. It gets hard to pull, and it can break if someone leans on it while it is open. Sliders open all the way and stay strong.', hint: 'With this weight a simple drawer gets stiff when it is far open. Sliders run easier.' };
function strain(L) {
  for (const [id, own] of [['strain0'], ['strain1', true], ['strain2']]) {
    const ks = (own ? mine(L) : L.map((_, k) => k)).filter(k => Drawers.strain(L[k], G.state.load)), el = $(id), kind = ks.length ? Drawers.strain(L[ks[0]], G.state.load) : '';
    const text = kind ? (L.length > 1 && ks.length < L.length && !(own && scope >= 0) ? `Drawer${ks.length > 1 ? 's' : ''} ${every(ks.map(k => k + 1))}: ` : '') + STRAIN[kind] : '';
    el.ks = ks; if (el.dataset.text === text) continue;
    el.dataset.text = text; el.replaceChildren(); el.className = 'strain'; if (!kind) continue;
    el.className = 'strain notice' + (kind === 'hint' ? ' calm' : ''); el.setAttribute('role', 'status');
    const acts = make('div', 'actions'), go = button(kind === 'warn' ? 'primary' : '', 'Use sliders'); go.addEventListener('click', () => change(el.ks, d => Drawers.slid(d, 'sliders')));
    acts.append(go); el.append(...(kind === 'warn' ? [make('b', '', 'Too heavy without sliders')] : []), make('div', '', text), acts);
  }
}
const inch = v => (v / 25.4).toFixed(1);
function sizes() { sized(); if (G.hooks.dims) G.hooks.dims(); }      // (the size of what is selected: workspace.js)
function sized() {
  if (V('only_bins')) { const c = G.closedSize(), n = V('own_drawer_things').length; $('dims').replaceChildren(`${n} ${n === 1 ? 'bin' : 'bins'}`, make('small', '', n ? `for ${c.slice(0, 2).join(' × ')} mm, up to ${Math.round(c[2])} mm high` : 'Add one under Bins')); return; }
  const c = G.closedSize(), t = `${c.map(Math.round).join(' × ')} mm`, i = `${c.map(inch).join(' × ')} in`;
  $('dims').replaceChildren(t, make('small', '', `${i}. Width, depth, height, closed`));
  $('closed').replaceChildren(t, make('small', '', i));
  const sh = G.state.shelf, d = sh - Math.ceil(c[2]), s = $('shelfnote');
  if (document.activeElement !== $('shelf')) $('shelf').value = sh || '';
  s.textContent = !sh ? '' : d < 0 ? `${-d} mm too tall. Make a drawer lower, or remove one.` : `Fits, with ${d} mm to spare.`;
  s.className = 'note ' + (d < 0 ? 'warn' : 'good');
}
boxed($('shelf'), 'Height of the shelf', 'mm', 10, () => Math.ceil(G.closedSize()[2] / 10) * 10);
$('shelf').addEventListener('change', () => { G.state.shelf = Math.min(9999, Math.max(0, Math.round(Number($('shelf').value) || 0))); G.save(); });

// ---------------------------------------------------------------- extras
const EXTRAS = [
  { p: 'carry_handle', n: 'Carry handle', t: 'Folds down into the top.', size: { grid_width: 4, grid_depth: 4 }, off: () => V('grid_width') >= 4 && V('grid_depth') >= 4 ? '' : 'Needs a width and a depth of 4 or more.' },
  { p: 'drawer_lock', n: 'Drawer lock', t: 'One sliding bar at the top keeps every drawer shut.', on: 'blade', no: 'none', size: { grid_width: 4 }, off: () => V('grid_width') >= 4 ? '' : 'Needs a width of 4 or more.' },
  { p: 'covered_drawers', n: 'Covered drawers', t: 'Each drawer closes the one below, so small things stay in their own drawer when the cabinet tips over.', must: () => Drawers.thin(G.drawers()) ? 'Thin drawers need this: the drawer above is their lid.' : '' },
  { p: 'safe_edges', n: 'Rounded edges', t: 'Smooth to carry and to bump into.' },
  { p: 'label_holder', n: 'Drawer labels', t: 'What is in it, on the front of every drawer.' },
  { p: 'bin_stacking_lip', n: 'Room for stackable bins', t: 'For bins with a stacking rim. Drawers are 4.4 mm taller.' },
  { p: '', n: 'Keys to join cabinets', t: 'Adds small keys to the print file, to join two cabinets side by side.', more: () => mixes() && !V('stack_any') ? ' Both need the same size and the same lock and handle choice.' : '', off: () => !Fit.joins(V) ? 'No room for them in a cabinet that is 4 or more wide and only 2 deep.' : V('sbs_enable') ? '' : 'The pockets for the keys are switched off under All settings.' },
];
for (const x of EXTRAS) {
  const l = make('label', 'bool'), i = make('input'), s = make('span'); x.i = i; x.note = make('div', 'note', x.t);
  i.type = 'checkbox'; i.id = 'x-' + (x.p || 'join'); s.append(make('span', 't', x.n), x.note); l.append(i, s); $('extras').append(l);
  i.addEventListener('change', () => { if (!x.p) { $('xjoin').checked = i.checked; $('xjoin').dispatchEvent(new Event('change')); } else switchTo(x, i.checked); });
}
function switchTo(x, on) { G.setMany({ [x.p]: on ? x.on || true : x.no || false }); }
// the same from the picture (grips.js): { off: why it cannot be, add() }
const extra = p => { const x = EXTRAS.find(x => x.p === p); return { off: x.off ? x.off() : '', set: on => did(() => switchTo(x, on), `${x.n} ${on ? 'added' : 'taken off'}.`) }; };
const FEET = {
  printed: 'Rubber feet, printed into the bottom in one go. They grip the table best. You need a spool of TPU (soft filament) for them.',
  solid: 'Solid: no rubber needed. The feet are part of the bottom, in its own plastic. The cabinet slides more easily on a smooth table.',
  push_in: 'Separate rubber feet that you push into the bottom. You need a spool of TPU (soft filament) for them.',
  none: 'No feet: the bottom is flat, and a cabinet on top is not held in place.',
};
// where it stands: a base with room for the toes for a cabinet on the floor
function stand() {
  const now = Drawers.BASES[V('floor_base')] ? V('floor_base') : 'none', on = now !== 'none', tip = on ? Together.tips(V) : '';
  press('standseg', [['none', 'Table or shelf'], ['low', 'Floor']], on ? 'low' : 'none', v => { if ((v !== 'none') !== on) G.setMany(v === 'none' ? { floor_base: 'none' } : { floor_base: v, feet: true }); });
  $('standhigh').hidden = !on; if (on) press('standhigh', Object.entries(Drawers.BASES).map(([k, mm]) => [k, `${{ low: 'Low', high: 'High' }[k]}, ${mm} mm`]), now, v => G.setMany({ floor_base: v }));
  $('standnote').textContent = !on ? '' : `A base with room for your toes. It keeps the cabinet off a wet floor. Open one drawer at a time.${tip ? ` This cabinet is ${tip}: it can fall forward when a full drawer is open. Tie it to the wall with an anti-tip strap.` : ' An anti-tip strap to the wall keeps it from falling forward.'}`;
  Experimental.floor($('standseg').children[1], on);
}
function feet() {
  stand();
  const now = V('feet') ? V('feet_style') : 'none', why = G.feetWhy();
  press('feetseg', [['printed', 'Rubber, printed in'], ['solid', 'Solid'], ['push_in', 'Rubber, pushed in'], ['none', 'None']], now, v => G.setMany(v === 'none' ? { feet: false } : { feet: true, feet_style: v }));
  $('feetseg').children[0].disabled = !!why;
  $('feetnote').textContent = FEET[now] + (why ? ` Rubber feet cannot be printed in: ${why}.` : '');
  Experimental.feet($('feetseg').children, now);
  // from 4 wide a cabinet can have a lock and a handle, and those decide where the feet stand
  const any = !!V('stack_any'); $('stackbox').hidden = !mixes(); $('x-stack').checked = any;
  $('stacknote').textContent = ''; Experimental.stack(any);
}
const mixes = () => V('grid_width') >= 4 && V('grid_depth') >= 2;
$('x-stack').addEventListener('change', () => G.setMany({ stack_any: $('x-stack').checked }));
function extras() { feet(); for (const x of EXTRAS) { const must = x.must ? x.must() : '', off = x.off ? x.off() : must; x.i.checked = !!must || !off && (!x.p ? G.state.join : x.on ? V(x.p) === x.on : !!V(x.p)); x.i.disabled = !!off; x.note.textContent = off ? `${x.t} ${off}` : x.t + (x.more ? x.more() : ''); Experimental.extra(x.p, x.i.parentNode.querySelector('.t'), x.note, x.i.checked); } }

// ---------------------------------------------------------------- print
function choose(mode) { G.setPick({ mode, drawer: G.pick.drawer ?? Math.min(latest, V('num_drawers') - 1), qty: G.pick.qty || {} }); $('xprog').textContent = ''; again(); }
function again() { parts(); G.showPlan(); Colors.shop(); }
// how it went stands below the button: into view
new MutationObserver(() => { if (tab === 'Print' && $('xprog').textContent) $('xprog').scrollIntoView({ block: 'nearest' }); }).observe($('xprog'), { childList: true, characterData: true, subtree: true });
$('whichdrawer').addEventListener('change', () => { G.setPick({ ...G.pick, drawer: Number($('whichdrawer').value) }); again(); });
let partKeys = '', partRows = [];
function options(sel, v) { sel.replaceChildren(...G.drawers().map((_, k) => { const o = make('option', '', G.drawerName(k)); o.value = k; return o; }).reverse()); sel.value = Math.min(v, V('num_drawers') - 1); }
function parts() {
  const p = G.pick, plan = G.planAll();
  p.drawer = Math.min(p.drawer || 0, V('num_drawers') - 1);
  mark('whatseg', p.mode);
  $('onedrawer').hidden = p.mode !== 'drawer'; $('someparts').hidden = p.mode !== 'parts';
  options($('whichdrawer'), p.drawer);
  if (p.mode !== 'parts') return;
  p.qty = p.qty || {}; for (const e of plan) p.qty[G.partKey(e)] = Math.min(p.qty[G.partKey(e)] || 0, e.qty);
  const keys = JSON.stringify(plan.map(e => [G.partKey(e), e.name, e.qty]));
  if (keys !== partKeys) {
    partKeys = keys;
    partRows = plan.map(e => { const r = make('div', 'part'), s = make('div', 'stepper'), k = G.partKey(e); s.setAttribute('role', 'group'); s.setAttribute('aria-label', e.name); r.append(make('span', '', e.name), s); return { r, k, e, set: stepper(s, e.name, d => { G.pick.qty[k] += d; again(); }) }; });
    $('someparts').replaceChildren(...partRows.map(x => x.r));
  }
  for (const { k, e, set } of partRows) set(String(p.qty[k]), `of ${e.qty}`, p.qty[k] <= 0 ? 'None' : '', p.qty[k] >= e.qty ? 'That is all of them' : '');
}
for (const id of ['dname']) $(id).addEventListener('input', () => { G.state.name = Design.plainText($(id).value); G.save('dname'); });
function noFiles(asked) {
  const no = Host.files === null || (asked && !Host.files);
  $('nofiles').hidden = !no; $('x3mf').hidden = no;
  if (asked && no) $('nofiles').scrollIntoView({ block: 'nearest' });
}
Host.filesKnown.then(() => noFiles()); noFiles();

// ---------------------------------------------------------------- the picture: status, open or closed, tap to select
let first = true;
function pill(text) { $('pill').hidden = !text; if (text) $('pilltext').textContent = text; }
G.on.status = (kind, text) => {
  if (kind === 'busy') { const e = /^Exporting: (.*)/.exec(text); pill(e ? `Making the print file: ${e[1]}` : first ? 'Getting ready…' : 'Building your cabinet…'); return; }
  pill(''); if (/^(Rendered|Quick)/.test(text)) first = false;
};
$('opendrawer').addEventListener('click', () => Stage.press());
let down = null;
const canvas = $('stage').querySelector('canvas');
canvas.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY, Date.now()] : null; });
canvas.addEventListener('pointerup', e => {
  if (bench || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || Date.now() - down[2] > 600) return;      // (the workspace: workspace.js)
  if (G.hooks.tap && G.hooks.tap(e)) return;
  const h = G.partAt(e.clientX, e.clientY); if (!h) return;
  if (V('only_bins')) { if (tab !== 'Colors') show('Bins', tab === 'Bins'); return; }
  if (tab === 'Bins' && h.drawer !== undefined && BinsUI.takes(h.drawer)) { select(h.drawer); BinsUI.show(); toView($('binwhich'), 0.02); return; }
  if (h.drawer !== undefined && tab !== 'Colors') { show('Drawers', tab === 'Drawers'); select(h.drawer); const b = inBand(h.drawer); toView(b && !isOpen(b) ? b.r : rows[h.drawer].r); return; }
  if (tab !== 'Colors') show('Colors');
  for (const r of document.querySelectorAll('.crow.found')) r.classList.remove('found');
  const r = (h.what === 'use' && ($(`r-use-group-${Paint.piece(h.k).g}`) || $('n-use').parentNode)) || (Paint.piece(h.k).of && $(`r-piece-${h.k}`)) || $(`r-group-${Paint.piece(h.k).g}`);
  if (r) { r.classList.add('found'); toView(r); }
});
function toView(el, place = 0.35, smooth) { const p = $('panes'), bar = document.querySelector('#panes>.pane:not([hidden])>.goback'), over = bar && !bar.contains(el) ? bar.offsetHeight + 12 : 0, t = el.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop; p.scrollTo({ top: Math.max(0, t - Math.max(over, p.clientHeight * place)), behavior: smooth && !still.matches ? 'smooth' : 'instant' }); }
// only as far as needed
function near(el) { const p = $('panes').getBoundingClientRect(), r = el.getBoundingClientRect(), d = r.top < p.top + 8 ? r.top - p.top - 8 : r.bottom > p.bottom - 8 ? Math.min(r.bottom - p.bottom + 8, r.top - p.top - 8) : 0; if (d) $('panes').scrollBy({ top: d, behavior: still.matches ? 'instant' : 'smooth' }); }
// a small window (a phone, a page zoomed in a lot) has no room for a line that always shows: it goes to the end of the settings
const lowWindow = matchMedia('(max-height:520px),(max-width:600px)'), foot = () => { if (lowWindow.matches) $('panes').append($('foot')); else document.querySelector('aside').append($('foot')); };
lowWindow.addEventListener('change', foot); foot();
// a keyboard on the screen covers the lower half: the box being typed in moves to the top of its pane
const touch = matchMedia('(pointer: coarse)').matches, typed = e => /^(text|search|number)$/.test((e && e.type) || '');
document.addEventListener('focusin', e => {
  const typing = touch && !!e.target.closest('#panes') && typed(e.target);
  if (typing) document.body.classList.add('typing');
  if (typing) setTimeout(() => { if (document.activeElement === e.target) toView(e.target, 0.06); }, 60);
});
// (not at once: a tap on a button beside the box takes the focus before it counts as a tap, and the button would have moved away)
document.addEventListener('focusout', () => setTimeout(() => { if (!typed(document.activeElement)) document.body.classList.remove('typing'); }, 150));

// ---------------------------------------------------------------- all settings
function find() {
  const q = $('find').value.toLowerCase().split(/\s+/).filter(Boolean), only = $('onlychanged').checked, on = q.length || only;
  let n = 0;
  for (const g of document.querySelectorAll('#pane-All .grp')) {
    let k = 0;
    for (const f of g.querySelectorAll('.field')) { const hit = q.every(w => (f.dataset.find || '').includes(w)) && (!only || f.classList.contains('mod')); f.hidden = !hit; if (hit) k++; }
    g.hidden = !!on && !k; n += k;
    if (on) { if (g.dataset.was === undefined) g.dataset.was = g.open ? '1' : ''; g.open = k > 0; } else if (g.dataset.was !== undefined) { g.open = !!g.dataset.was; delete g.dataset.was; }
  }
  // things that have a place of their own on the five tabs
  const there = !q.length || only ? [] : ELSEWHERE.filter(([, , words]) => q.every(w => w.length > 2 && words.split(' ').some(x => x.startsWith(w) || x.length > 3 && w.startsWith(x))));
  $('findnote').textContent = !on ? '' : n ? `${n} setting${n > 1 ? 's' : ''}` : only && !q.length ? 'You have not changed anything here.' : there.length ? '' : 'Nothing found. Try another word.';
  $('findthere').replaceChildren(...there.map(([to, what]) => { const p = make('p', '', `${what} `), b = button('golink', `Go to ${to}`); b.dataset.tab = to; p.append(b); return p; }));
}
const ELSEWHERE = [      // [tab, what is there, the words people look for]
  ['Drawers', 'The order of the drawers: drag them, or use Up and Down.', 'order reorder move swap sort drag up down arrange position'],
  ['Drawers', 'What is written on the labels.', 'label text word name writing'],
  ['Drawers', 'How many drawers, how high, and what is inside each one.', 'drawer height add remove copy duplicate delete number pencil pen marker compartment divider bottom gridfinity bin slider simple'],
  ['Bins', 'Bins for cutlery, tools, batteries and other things.', 'bins cutlery spoons forks silverware tools wrenches screwdrivers sockets batteries spices tape cards holder organizer insert gridfinity inside'],
  ['Bins', 'There are no holes for magnets: the squares hold the bins.', 'magnet hole'],
  ['Drawers', 'What the drawers carry. The floors are made strong enough for it.', 'weight heavy load strong strength screw metal magnet kg lb'],
  ['Print', 'Which printer you have.', 'printer bed bambu a1 mini p1s p2s x1 h2d h2s h2c h3c prusa creality ender snapmaker anycubic elegoo qidi flashforge sovol voron other brand slicer'],
  ['Colors', 'Colors and filaments.', 'color colour filament pla petg tpu ams theme brand spool prusament polymaker esun sunlu overture'],
  ['Extras', 'The lock, the carry handle, covers, feet and a base for the floor.', 'floor base kickboard toe kick plinth lock padlock carry handle cover lid rounded feet foot join connect stack'],
  ['Print', 'One drawer at a time, everything at once, single parts, and plans for several printers.', '3mf file print export plate download part plan spool time'],
  ['Extras', 'The names and symbols on the parts, and the code on the back.', 'names marks symbols engraved qr code back address letters'],
  ['Print', 'How to put it together.', 'instruction manual assembly assemble build step pdf'],
];
$('find').addEventListener('input', find); $('onlychanged').addEventListener('change', find);

// ---------------------------------------------------------------- an extra that this size cannot have: one press makes the cabinet large enough and switches it on
for (const x of EXTRAS) if (x.size) {
  x.fix = button('fixit'); x.fix.addEventListener('click', () => { G.setMany({ ...x.want(), [x.p]: x.on || true }); x.i.focus({ preventScroll: true }); });
  x.want = () => Object.fromEntries(Object.entries(x.size).filter(([k, v]) => V(k) < v)); x.i.closest('label').after(x.fix);
}
function fixes() {
  for (const x of EXTRAS) if (x.size) {
    const w = x.want(), k = Object.keys(w), can = k.length > 0 && G.fits(G.ifSet(w)); x.fix.hidden = !can;
    if (can) x.fix.textContent = `Make it ${k.map(n => `${w[n]} ${n === 'grid_width' ? 'wide' : 'deep'}`).join(' and ')}`; else if (k.length) x.note.textContent += ` The ${printer()} cannot print one that big.`;
  }
}

// ---------------------------------------------------------------- everything follows the design
let ready = false;
function refresh() {
  if (!ready) return;
  const s = G.state; if (G.stamp !== saidAt) tell('');       // (its Undo would take back something else)
  $('bins-empty').hidden = !V('only_bins') || V('own_drawer_things').length > 0; $('ownmeasure').classList.toggle('primary', !V('own_drawer_inside_width'));      // (its size is there already: measuring is not the next thing to do)
  { const on = V('only_bins'), n = $('pane-Colors').querySelector('.next'); n.dataset.tab = on ? 'Print' : 'Extras'; n.textContent = `Next: ${n.dataset.tab}`; if (TABS.includes(tab) && !steps().includes(tab)) show('Bins'); if (!steps().includes(from)) from = 'Bins'; }      // (only bins: no drawers and no extras)
  mark('usecards', s.use); mark('loadcards', s.load);
  for (const id of ['ink', 'useink', 'backcode']) { mark(id + 'seg', $(id).value); $(id + 'pic').dataset.v = $(id).value; for (const b of $(id + 'seg').children) b.disabled = [...$(id).options].find(o => o.value === b.dataset.v).disabled; }
  $('marksnow').textContent = [['ink', 'Part names'], ['useink', $('h-useink').textContent], ...($('backcode').value === 'none' ? [] : [['backcode', 'On the back']])].map(([id, t]) => { const o = $(id).selectedOptions[0]; return `${t}: ${o ? o.textContent.toLowerCase().replace('qr', 'QR') : 'mixed'}.`; }).join(' ');
  size(); drawers(); if (tab !== 'Arrange') sizes(); BinsUI.show(); extras(); fixes(); Experimental.notes();
  $('askprinter').hidden = s.chosen; $('fitprinter').hidden = s.chosen; if (tab === 'Home') Home.show(); if (tab === 'Photo') Photo.show();
  for (const id of ['dname']) if (document.activeElement !== $(id)) $(id).value = s.name;
  if (window.Stage) Stage.button();
  $('undo').disabled = !G.canUndo; $('redo').disabled = !G.canRedo; $('usetip').textContent = Instructions.tip(V('num_drawers'));
  options($('xdrawer'), Number($('xdrawer').value) || 0);
  Colors.build();
  if (tab === 'Print') { parts(); if (!G.exporting) G.showPlan(); }
  if ($('onlychanged').checked) find();
}
G.on.changed = refresh;
G.on.shown = () => { if (ready) Colors.build(); };
G.on.noFiles = noFiles;
G.on.also = (text, more) => { also = more && also && performance.now() - born < 300 ? `${also} ${text}` : text; tell(also, true); };
G.on.ready = () => { ready = true; Experimental.settings(); refresh(); begin(); Designs.fromAddress(); };
// a drawer from the list of the project: selected, with its settings below it. -1: none
function pick(k) { whole = -1; span = 1; if (k < 0 || !rows[k]) { picked = scope = -1; drawers(); return; } picked = scope = k; const b = inBand(k); drawers(); toView(b && !isOpen(b) ? b.r : rows[k].r, 0.02); }
const picks = () => { const g = chosen(); return g ? Array.from({ length: g.n }, (_, i) => g.at + i) : picked >= 0 ? [picked] : []; };
window.UI = { extra, frontColor() { front(); $('frontdots').more(); }, sizeEnds, sizeTo, highEnds, highTo, moved, oddLabel, looksOf, giveLooks, holding, boxed, dots, handy, usedNow, front, lowestWhy, sized, pick, get picks() { return picks(); }, toView, aim, use, cannot, another, find, get many() { return many; }, top: () => { $('panes').scrollTop = 0; }, kept: n => tell(`Yours is kept under My projects: ${n}.`, true), focusOn, get last() { return from; }, show, refresh, stepper, moveTo, redo, tell, watch, unfold, get tab() { return tab; }, get picked() { return picked; } };
// where the page begins: where it was when it is loaded again (a phone throws a page away while one is in another app), else Home
const was = (history.state || {}).pane; let landing = /^#photo$/i.test(location.hash) ? 'Photo' : PANES.includes(was) ? was : 'Home';
function begin() { show(landing, false, landing === was); }
show('Home', false, true);
}
