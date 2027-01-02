// Designs that were saved by themselves, sharing one, and opening one that somebody shared. A saved design is one small object: {v: 1, id, name, who, at (ms), state, pic}.
// Today everything is a project (project.js), and nothing new is saved here. The designs from before stay where they are and are shown as projects (Project.list). Only where the page has the person's
// own list (host.js: the same on all their devices) a project with one cabinet is written here too (mirror).
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, LIST = 'gfd-designs-v1', WHO = 'gfd-who', LAST = 'gfd-last-shared';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const recall = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const good = d => d && typeof d === 'object' && /^[\w-]{1,60}$/.test(d.id) && d.state && typeof d.state === 'object';
const tidy = d => ({ v: 1, id: d.id, name: Design.plainText(String(d.name || '')) || 'My cabinet', who: Design.plainText(String(d.who || '')).slice(0, 40), at: Number(d.at) || 0, state: d.state,
  pic: typeof d.pic === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(d.pic) && d.pic.length < 20000 ? d.pic : '', sent: !!d.sent });
let designs = [], kept = true, account = null, sure = false;       // sent: the account has it
try { designs = JSON.parse(recall(LIST) || '[]').filter(good).map(tidy); } catch (_) {}
function keep() { designs.sort((a, b) => b.at - a.at); kept = G.store(LIST, JSON.stringify(designs)); }

// ---- the account's list
const line = new Map();                  // one write at a time per design
function write(id, f) { const p = (line.get(id) || Promise.resolve()).then(f).catch(() => { sure = false; render(); }); line.set(id, p); return p; }
function send(d) {
  if (!account) return;
  const { sent, ...doc } = d;
  write(d.id, async () => { await account.set(d.id, JSON.parse(JSON.stringify(doc))); const e = designs.find(x => x.id === d.id); if (e && e.at === d.at) { e.sent = true; keep(); } });
}
function got(docs, certain) {
  docs = docs.filter(good).map(d => ({ ...tidy(d), sent: true }));
  const there = new Map(docs.map(d => [d.id, d]));
  // a cached answer can be old or empty: it only adds. A certain one also takes away what another device removed.
  const mine = designs.filter(d => !there.has(d.id) && !(certain && d.sent)), newer = designs.filter(d => there.has(d.id) && d.at > there.get(d.id).at);
  for (const d of newer) there.set(d.id, d);
  designs = [...there.values(), ...mine]; keep();
  if (certain) { sure = true; for (const d of [...mine, ...newer]) if (!d.sent) send(d); }
  render();
}
Host.account().then(a => { account = a; if (a) a.listen(got, () => { sure = false; render(); }); }).catch(() => {});

// ---- changing the list; d null: remove. Returns the step for Undo.
const render = () => { if (window.Desk && window.UI && UI.tab === 'Home') Home.show(); };
function change(id, d) {
  const before = designs.find(x => x.id === id) || null;
  designs = designs.filter(x => x.id !== id);
  if (d) { d = { ...tidy(d), sent: false }; designs.push(d); send(d); }
  else if (account) write(id, () => account.remove(id));
  keep(); render();
  return { id, before, after: d };
}
G.hooks.design = (id, d) => { change(id, d && { ...d, at: account ? Date.now() : d.at }); };      // (a list on several devices takes the newest)
// a project with one cabinet, for the other devices of this person. Returns the step for Undo
const mirror = (p, name) => { if (!account || p.items.length > 1) return null; const i = p.items[0], id = p.id.replace(/^d-/, ''); return change(id, { id, name, who: i.who || Design.plainText(recall(WHO) || ''), at: p.at || Date.now(), state: i.state, pic: G.picture(208, 156) }); };
// another device has changed it since: then it is shown beside the one here, and nobody has to guess which one is right
const newer = (d, p) => !!account && d.at > (p.at || 0) + 1000 && p.items.length === 1 && JSON.stringify(d.state) !== JSON.stringify(p.items[0].state);
const V = n => G.value(n);
const bare = st => { const { preset, name, ...o } = G.design.write(st); return o; };
const read = (o, bed) => { try { return G.design.read(o, bed); } catch (_) { return null; } };      // null: from a later version of this page

// ---- what a design is, in words
function words(st) {
  const get = G.look(st), n = get('num_drawers'), t = (get('label_holder') ? G.labelWords(get) : []).filter(Boolean);
  if (get('only_bins')) { const l = get('own_drawer_things'), n = [...new Set(l.map(q => window.BinsUI ? BinsUI.name(q) : ''))].filter(Boolean); return { size: `${l.length} ${l.length === 1 ? 'bin' : 'bins'} for a drawer you have, ${get('own_drawer_width')} × ${get('own_drawer_depth')} squares`, labels: [], bins: n.slice(0, 12).join(' · ') + (n.length > 12 ? ` and ${n.length - 12} more` : '') }; }
  return { size: `${get('grid_width')} wide, ${get('grid_depth')} deep, ${n} drawer${n > 1 ? 's' : ''}${st.use === 'carry' ? ', carry case' : ''}`, labels: t };
}

// ---- sharing: the design as a message with a link
const codeOf = (st, who) => ShareCode.same(G.design.forLink(st, who)), linkOf = (st, who) => ShareCode.encode(G.design.forLink(st, who));      // (to compare; to send)
let sharing = null;
function message() {
  if (sharing.set) { const t = Design.plainText($('sh-name').value); sharing.set.rename(t); return { title: t || 'My cabinets', text: `${t || 'My cabinets'}. Cabinets with drawers, to 3D print. Tap to see them`, url: sharing.set.link() }; }
  const name = Design.plainText($('sh-name').value), who = Design.plainText($('sh-who').value).slice(0, 40);
  if (who !== (recall(WHO) || '')) G.store(WHO, who);
  if (sharing.mine && name !== G.state.name) { G.state.name = name; G.save('dname'); }
  const bins = sharing.st.params.only_bins, title = name || (bins ? 'My bins' : 'My cabinet');
  return { title, text: `${title}${who ? `, by ${who}` : ''}. ${bins ? 'Bins for a drawer' : 'A cabinet with drawers'}, to 3D print. Tap to see it and change it`, url: `${Host.address}#d-${sharing.made ? ShareCode.encode(G.design.asMade({ ...sharing.made, name }, who)) : linkOf({ ...sharing.st, name }, who)}` };
}
function share(st, who, set1) {
  // set: several cabinets together, from the arrangement or from the workspace (desk.js): { name, title, label, link(), rename(name) }
  const set = set1 || (st ? null : G.hooks.whole ? G.hooks.whole() : window.UI.tab === 'Arrange' && Arrange.set && Arrange.set.cols.length ? { name: Arrange.set.name, link: Arrange.link, rename: Arrange.rename } : null); $('sh-title').textContent = (set || {}).title || (set ? 'Share this arrangement' : 'Share this design'); $('sh-namelabel').textContent = (set || {}).label || (set ? 'Name of the arrangement' : 'Name of the design'); $('sh-whobox').hidden = !!set;
  sharing = { set, st: st ? read(st) : { ...G.state }, mine: !st, made: st && earlier(st) ? st : null };      // (made: an older cabinet stays one)
  $('sh-name').placeholder = set ? 'My cabinets' : sharing.st.params.only_bins ? 'My bins' : 'My cabinet'; $('sh-name').value = set ? set.name : sharing.st.name; $('sh-who').value = who || recall(WHO) || '';
  $('sh-msg').textContent = ''; $('sh-text').hidden = true; $('sh-send').hidden = !Host.send; $('sh-copy').className = Host.send ? '' : 'primary'; $('sh-how').textContent = Host.send ? 'Sends' : 'Copies';
  LinkModel.load(); $('sharebox').showModal(); $(Host.send ? 'sh-send' : 'sh-copy').focus({ preventScroll: true });
}
for (const b of document.querySelectorAll('#share, .sharenow')) b.addEventListener('click', () => share());
$('sh-close').addEventListener('click', () => $('sharebox').close());
$('sh-copy').addEventListener('click', async () => {
  const m = message(), t = `${m.text}: ${m.url}`;
  if (await Host.copy(t)) { $('sh-text').hidden = true; $('sh-msg').textContent = 'Copied. Paste it into a message.'; return; }
  $('sh-msg').textContent = 'Copy this text and paste it into a message:';
  $('sh-text').hidden = false; $('sh-text').value = t; $('sh-text').focus(); $('sh-text').select();
});
$('sh-send').addEventListener('click', async () => { try { await Host.send(message()); $('sh-msg').textContent = ''; } catch (e) { if (e.name !== 'AbortError') $('sh-msg').textContent = 'That did not work. Use Copy instead.'; } });
for (const id of ['sh-name', 'sh-who']) $(id).addEventListener('input', () => { $('sh-msg').textContent = ''; $('sh-text').hidden = true; });

// ---- opening a shared design. Nothing in it is trusted: read() in design.js keeps only settings, choices and filaments that exist.
const { TOLD } = LinkModel;
const printer = b => Fit.BEDS[b].name.replace('Bambu Lab ', '');
const fitsNot = () => `Not all of it fits your ${printer(Project.mine)}. It opens as it was made, and then you can make it fit. `;
let waiting = null;
// made with an earlier design, whose parts do not fit today's (sharecode.js: DESIGNS): a spare part, or a new cabinet? (spare.js)
const earlier = d => ShareCode.madeWith(d) < ShareCode.NOW;
function askOlder(o, beside) { look(); if (G.hooks.arrived) G.hooks.arrived({}); forget(); if ($('incoming').open) $('incoming').close(); Spare.older({ ...o, fresh: () => { if (waiting && waiting.set) waiting.set = Project.renewed(waiting.set); $(beside ? 'in-join' : 'in-open').click(); } }); }
// steps: the link on printed instructions. It goes straight to the steps, for the printer they were made for
// plan: from a link in plain words. Assistants write those, so it is the answer somebody has been waiting for
function arrive(d, again, steps, plan) {
  const mine = G.state, st = G.design.read({ ...d, params: { ...d.params, drawer_open: G.value('drawer_open') } }, Project.mine || undefined);
  const code = ShareCode.same(d), last = JSON.parse(recall(LAST) || 'null');
  if (last && last.code === code && last.now === codeOf(mine)) { if (steps) window.InstructionsView.open(); else { forget(); if (again || plan) say(plan ? 'This plan is open already.' : 'This design is already open.'); } return; }
  const w = words(st), who = Design.plainText(String(d.who || '')).slice(0, 40), over = !steps && Project.misfits(d).length;
  waiting = { d: { ...d, params: { ...d.params, drawer_open: G.value('drawer_open') } }, code, plan, steps: steps && location.hash };
  if (earlier(d) && !plan) { waiting.steps = undefined; askOlder({ d, name: st.name, steps }); return; }
  if (steps) { $('in-open').click(); window.InstructionsView.open(); return; }
  $('in-build').hidden = $('in-spare').hidden = !!plan || !!(d.params || {}).only_bins; look(plan, st.name);
  $('in-title').textContent = plan ? 'Here is your plan' : st.name || 'A shared design';
  $('in-size').textContent = `${who ? `By ${who}. ` : ''}${w.size.replace(/^./, c => c.toUpperCase())}.`;
  $('in-drawers').textContent = w.bins ? w.bins : w.labels.length ? `Labels: ${w.labels.slice().reverse().join(', ')}.` : '';
  $('in-note').textContent = (over ? fitsNot() : '') + (own() ? 'Your own project stays under My projects.' : '') + (plan ? ' You can open this plan again from your chat at any time.' : '');
  $('in-open').hidden = false; $('in-no').textContent = 'Not now'; if (G.hooks.arrived) G.hooks.arrived(waiting);
  if (!$('incoming').open) $('incoming').showModal();
}
// a whole arrangement of cabinets
// beside: it was asked for under Add, so that comes first
function arriveSet(s, plan, beside, steps) {
  const was = s.p || Project.fromSet(s); if (Project.older(was) && !plan) { waiting = { set: s }; askOlder({ p: was, name: s.name, steps }, beside); return; }
  if (steps) { look(); waiting = { set: s, steps: location.hash }; $('in-open').click(); window.InstructionsView.together(); return; }      // (the link on printed instructions for all of it)
  const p = s.p || Project.fromSet(s), who = [...new Set(p.items.map(c => c.who).filter(Boolean))]; look(plan, s.name); $('in-build').hidden = true; $('in-spare').hidden = !!plan || !p.cols.length; waiting = { set: s };
  $('in-title').textContent = plan ? 'Here is your plan' : s.name || 'A project'; $('in-size').textContent = `${Desk.words(p)}${who.length ? `, by ${who.join(' and ')}` : ''}.`;
  $('in-drawers').textContent = Desk.named(p); $('in-note').textContent = `${Project.misfits(p).length ? fitsNot() : ''}Your own projects stay as they are.`;
  $('in-open').hidden = false; $('in-no').textContent = 'Not now'; if (G.hooks.arrived) G.hooks.arrived(waiting, beside); if (!$('incoming').open) $('incoming').showModal(); if (beside) $('in-join').focus({ preventScroll: true });
}
// what a link in plain settings asked for and did not get (plain.js)
function tell(l = []) { $('in-told').hidden = !l.length; $('in-changes').replaceChildren(...[...l.slice(0, 12), ...(l.length > 12 ? [`And ${l.length - 12} more.`] : [])].map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); }
// the way a plan looks: its own name under the title, and one clear way on
function look(plan, name) { $('in-name').hidden = !plan || !name; $('in-name').textContent = name || ''; $('in-open').textContent = plan ? 'Open my plan' : 'Open'; }
$('incoming').addEventListener('close', () => tell());
function say(text) {
  look(); $('in-build').hidden = $('in-spare').hidden = true; waiting = null; if (G.hooks.arrived) G.hooks.arrived({}); $('in-title').textContent = 'Shared design'; $('in-size').textContent = text; $('in-drawers').textContent = $('in-note').textContent = '';
  $('in-open').hidden = true; $('in-no').textContent = 'OK';
  if (!$('incoming').open) $('incoming').showModal();
}
// the link has done its work once somebody has answered: a reload shows the design as it is then, not the question again. (A link to the steps does so as long as the steps are open.)
// (whoever has seen a design here does not get the introduction then)
function forget() { if (/^#([ds]-|i?\d{6})/.test(location.hash) || isCode(location.hash)) try { localStorage.setItem('gfd-intro-seen', '1'); history.replaceState(history.state, '', location.pathname + location.search); } catch (_) {} }
$('incoming').addEventListener('close', forget);
// (and before the answer opens another page: the entry of the browser's history that the link came in must not ask again when somebody goes back)
$('incoming').addEventListener('click', e => { if (e.target.closest('button')) forget(); }, true);
document.addEventListener('close', e => { if (e.target.id === 'howto') forget(); }, true);
// is there something of one's own on the screen? Not an example that nobody has touched
const own = () => Project.many || !!Project.now.name || !G.example();
$('in-no').addEventListener('click', () => $('incoming').close());
$('in-spare').addEventListener('click', () => { const w = waiting; $('incoming').close(); if (!w) return; if (w.set) Spare.project(w.set.p || Project.fromSet(w.set)); else Spare.design(w.d); });
$('in-open').addEventListener('click', () => {
  if (waiting.set) { const { set: s, steps } = waiting; waiting = null; $('incoming').close(); G.hooks.take(s); if (steps) history.replaceState(history.state, '', location.pathname + location.search + steps); return; }
  const { d, code, plan, steps } = waiting;
  Arrange.remember({ name: G.design.read(d).name || 'Shared design', who: d.who, state: bare(G.design.read(d)) });
  Project.receive(d, G.hooks.keep(), steps);
  G.store(LAST, JSON.stringify({ code, now: codeOf(G.state) }));
  $('incoming').close();
  window.UI.show('Item'); if (steps) history.replaceState(history.state, '', location.pathname + location.search + steps); if (plan) window.UI.tell('This is your plan. Change what you like. When it is right, go to Print.');
});
// a link that nothing here can read is never passed over in silence. It may be of a form that is newer than this page, which was open or kept by the browser from before:
// then the page is loaded once afresh, past everything kept. It says so if that did not help
const LOST = 'This link can\u2019t be opened. It may be cut off or changed. Ask for it again, or start a new design.', AFRESH = 'gfd-afresh';
// does this look like the code of a link? Not a word (#steps, #my-drawers, #Section2), not a place on this page, and no settings in words (plain.js)
function isCode(hash) {
  const t = hash.slice(1).replace(/-steps$/, '').replace(/[).,;:!?\]>'"]+$/, ''); if (/^[a-z]-[0-9A-Za-z]/.test(t) && isCode('#' + t.slice(2))) return true;
  return /^[0-9A-Za-z]{5,}$/.test(t) && !document.getElementById(t) && !/^[A-Za-z]?[a-z]+\d{0,3}$|^[A-Z]+\d{0,3}$|^\d{1,11}$/.test(t) && (/\d/.test(t) || (t.match(/[a-z][A-Z]/g) || []).length > 2);
}
// false: it was tried for this link, or it cannot be done here
async function afresh() {
  const at = location.href, link = location.hash; if (!/^https?:$/.test(location.protocol) || window.top !== window) return false;
  try { if (sessionStorage.getItem(AFRESH) === link) return false; sessionStorage.setItem(AFRESH, link); if (sessionStorage.getItem(AFRESH) !== link) return false; } catch (_) { return false; }
  const end = new AbortController(), t = setTimeout(() => end.abort(), 15000), get = u => fetch(u, { cache: 'reload', signal: end.signal }).then(r => { if (!r.ok) throw new Error(u); return r.text(); });
  try {
    const page = new DOMParser().parseFromString(await get(location.pathname + location.search), 'text/html'), here = u => u.origin === location.origin && /\.(js|css)$/.test(u.pathname);
    const l = [...[...page.querySelectorAll('script[src], link[rel=stylesheet]')].map(x => x.getAttribute('src') || x.getAttribute('href')), ...performance.getEntriesByType('resource').map(x => x.name)].map(u => new URL(u, at)).filter(here);
    await Promise.allSettled([...new Set(l.map(u => u.href))].map(get));
  } catch (_) { try { sessionStorage.removeItem(AFRESH); } catch (_) { /* nothing kept */ } return false; } finally { clearTimeout(t); }      // (no connection: the page stays, and the next try may do it)
  if (location.href !== at) return true;                                     // (another link came meanwhile)
  location.reload(); return true;                                             // (what is on the screen is kept with every change)
}
const unread = async () => { if (!await afresh()) say(LOST); };
async function fromAddress(e) {
  if (/^#photo$/i.test(location.hash)) { history.replaceState(history.state, '', location.pathname + location.search); UI.show('Home'); return; }      // (a page there was once: links to it lead Home)
  const p = Plain.compact(location.hash, true); if (p && p.why) { say(p.why); return; } if (p) { history.replaceState(history.state, '', p.hash); tell(p.told); }      // plain settings become an ordinary link first
  const hash = LinkModel.fromDigits(location.hash);      // (a QR code has only digits there)
  if (/^#s-/.test(hash)) { try { arriveSet(await LinkModel.open(() => Arrange.decode(hash)), !!p, false, /-steps$/.test(hash)); } catch (x) { await failed(x); } return; }
  if (!/^#d-/.test(hash)) { if (isCode(hash)) await unread(); return; }
  try { arrive(await LinkModel.open(() => ShareCode.find(hash)), !!e, /-steps$/.test(hash), !!p); } catch (x) { await failed(x); }
}
// (cut off or changed: the form is known, a fresh page would not help)
const failed = x => x.message === 'rules' ? say(TOLD.rules) : x.message === 'newer' ? unread() : say(LOST);
addEventListener('hashchange', fromAddress);
async function paste() {
  const n = $('pastenote'); n.textContent = '';
  const p = Plain.compact($('pasted').value), t = p ? p.hash : $('pasted').value; if (p && p.why) { n.textContent = p.why; return; } if (p) tell(p.told);
  let d; try { const s = await LinkModel.open(() => Arrange.decode(t)); if (s) { $('pasted').value = ''; arriveSet(s, !!p); return; } d = await LinkModel.open(() => ShareCode.find(t)); } catch (e) { n.textContent = TOLD[e.message] || TOLD.damaged; return; }
  if (!d) { n.textContent = 'There is no design in this text. Copy the whole message and paste it here.'; return; }
  $('pasted').value = ''; arrive(d, true, false, !!p);
}
$('openpasted').addEventListener('click', paste);
$('pasted').addEventListener('keydown', e => { if (e.key === 'Enter') paste(); });

// (a field of one line takes the line breaks out, and then the link and the first word of the next line would be one)
document.addEventListener('paste', e => {
  const f = e.target, t = f.matches && f.matches('#pasted, #dk-paste') && e.clipboardData ? e.clipboardData.getData('text') : ''; if (!/[\r\n]/.test(t)) return; e.preventDefault();
  f.setRangeText(t.replace(/\s*[\r\n]\s*(?=[&,])/g, '').replace(/\s*[\r\n]\s*/g, ' '), f.selectionStart, f.selectionEnd, 'end');
});
// ---- files, as an extra. One cabinet as always: { gridfinidrawer: 1, name, state }. A project of several: { gridfinidrawer: 1, name, project }
async function toFile(p, name) {
  const say = t => { $('filenote').textContent = t; }, one = p.items.length === 1, i = p.items[0], { active, guest, ...rest } = p;
  // (the pictures on its cabinets go with it: a file is the one place beside this browser that has them)
  const pics = await ArtStore.pack(p.items.flatMap(i => { const q = i.state.paint || {}, t = q.theme || {}; return [...(q.art || []).map(l => l.pic), ...[t, ...Object.values(t.one || {})].map(r => r.data).filter(Boolean)]; }));
  try { const r = await Host.files.save({ filename: `${G.fileName(name) || 'cabinet'}.json`, data: new Blob([JSON.stringify({ gridfinidrawer: 1, name, ...(Object.keys(pics).length ? { pics } : {}), ...(one ? { state: i.state } : { project: rest }) })], { type: 'application/json' }) }); say(Host.said(r, `${name} is saved as a file.`)); return r !== ''; } catch (_) { say('Not saved.'); return false; }
}
$('fromfile').addEventListener('click', () => $('filein').click());
$('filein').addEventListener('change', async () => {
  const f = $('filein').files[0]; $('filein').value = '';
  if (!f) return;
  try {
    if (f.size > 60e6) throw new Error('too big');
    const o = JSON.parse(await f.text()); if (!o || !o.gridfinidrawer) throw new Error('not ours'); await ArtStore.unpack(o.pics); $('filenote').textContent = '';
    if (o.project) { const p = Project.tidy({ ...o.project, id: '', name: o.name }); if (!p) throw new Error('not ours'); if (p.items.some(i => !read(i.state))) throw new Error('newer'); arriveSet({ name: p.name, p }); return; }
    if (!o.state || typeof o.state !== 'object') throw new Error('not ours'); arrive((d => { const { art, theme } = G.design.read(o.state).paint || {}, params = { ...d.params }; if (!d.paint || !art && !theme) return d; if (theme) delete params.theme; return { ...d, params, paint: { ...d.paint, ...(art ? { art } : {}), ...(theme ? { theme } : {}) } }; })(earlier(o.state) ? G.design.asMade({ ...o.state, name: o.name }, '') : G.design.forLink(G.design.read({ ...o.state, name: o.name }), '')), true);      // (a file has the pictures and all of the theme, an older one too)
  } catch (e) { $('filenote').textContent = e.message === 'newer' ? TOLD.newer : 'This is not a design from this page.'; }
});

// the address on printed instructions: this design, open at its steps. Without the name of who made it
const stepsLink = (st = G.state) => `${Host.open}#d-${linkOf(st, '')}-steps`;
// the address in a problem report: this design without its name and its maker
const reportLink = () => `${Host.open}#d-${ShareCode.encode(G.design.forLink({ ...G.state, name: '' }, '', true))}`;      // (a report is public: it tells no more than the code on the back)
window.Designs = { arriveSet, get coming() { return waiting; }, bare, read, stepsLink, reportLink, words, fromAddress, share, change, mirror, newer, toFile, get account() { return !!account && sure; }, get kept() { return kept; }, get list() { return designs; } };
}
