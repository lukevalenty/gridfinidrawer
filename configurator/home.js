// The first page, My projects. What was made here, the latest one large, each with its three ways in (desk.js draws them); how to begin something new; and what belongs to the person and not to a project: their printers
// and the help. Who comes for the first time sees how to begin.
//   Home.show()     brings it up to date
//   Home.help(by)   the same help as a small menu, at the button that is in the head of every page
//   gfdStart(way)   'design', 'examples' or 'open': where the introduction lets people go on
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, V = n => G.value(n);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }, svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
// plain: nobody has done anything with the design on the screen yet. first: and nothing else was ever made here
const plain = () => G.plainOne && !V('only_bins'), first = () => plain() && !(window.Project && Project.now && (Project.now.items.length > 1 || Project.now.name || Project.list().length));
const I = { intro: '<path d="M4 5h16v14H4zM10 9v6l5-3z"/>', broke: '<path d="M14 4a5 5 0 0 0-5.500 6.500L3 16l5 5 5.500-5.500A5 5 0 0 0 20 10l-3 3-3-1-1-3 3-3z"/>', report: '<path d="M5 21V4h13l-3 4.500 3 4.500H5"/>', code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>', all: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>',
  printer: '<path d="M4 21V3h16v18M2 21h20M4 7h16M10 7v3l2 2 2-2V7M8.500 21v-5h7v5"/>', when: '<path d="M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3.500 2"/>', fit: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>' };
const REPO = 'https://github.com/lukevalenty/gridfinidrawer', report = make('button'); report.type = 'button'; report.hidden = true; report.dataset.report = ''; document.body.append(report);      // (report.js hears a press on anything that says so)
const inProject = () => !!window.UI && UI.tab !== 'Home';
// [name, what it is, picture, what it does, only inside a project]
const HELP = [['Introduction', 'What it can do', I.intro, () => Intro.open()], ['Something broke?', 'What to do, and the part again', I.broke, () => InstructionsView.repair(), true], ['Every small setting', 'All that the model can do', I.all, () => UI.show('All'), true], ['Report a problem', 'It takes your design along', I.report, () => report.click()], ['Source code', 'On GitHub', I.code, () => window.open(REPO, '_blank', 'noopener')]];
const help = by => Workspace.menu(HELP.filter(h => !h[4] || inProject()).map(([t, sub, icon, f]) => ({ t, sub, icon, f })), by);
$('helpgo').addEventListener('click', () => help($('helpgo')));
const line = (t, sub, icon, f) => { const b = make('button', 'pj-line'), s = make('span'); b.type = 'button'; b.innerHTML = svg(icon); s.append(make('b', '', t), ...(sub ? [make('small', '', sub)] : [])); b.append(s); b.addEventListener('click', f); return b; };
let drawn = '';
function show() {
  if (window.Project && !Project.now) return;      // (the page is still opening: desk.js asks again)
  const f = first(), p = $('pane-Home'); p.classList.toggle('first', f); $('pj-first').hidden = !f; $('dk-projects').hidden = $('dk-new').hidden = f; $('h-example').textContent = f ? 'Or begin with an example' : 'Start from an example'; $('h-home').classList.toggle('sr', f);
  if (!window.Desk) return; if (!f) Desk.projects(); const K = PrintPlan.kit, L = K.printers(), model = q => { const u = K.unitOf(q.id); return u && u.model && u.model !== q.name ? u.model : ''; }, key = JSON.stringify([L.map(q => [q.name, model(q)]), G.state.chosen && G.state.bed]); if (drawn === key) return; drawn = key;
  // what belongs to the person: the same windows as in Print
  const A = window.PrintRoom ? PrintRoom.ask : null, one = !L.length && G.state.chosen ? Fit.BEDS[G.state.bed].name : ''; if (!A) return;
  $('pj-printers').replaceChildren(...L.map(q => line(q.name, model(q), I.printer, () => A.printer(q.id))), line(L.length ? 'Printers and spools' : one || 'Choose your printer', L.length ? 'Add one, or say what is in it' : one ? 'Your printer. Tap to change' : 'So that every part fits its bed', I.printer, () => L.length ? A.printers() : $('printernow').click()),
    line('Your times', 'When you can change plates', I.when, () => A.when()), ...(L.length ? [line('Make it fit your printer', 'A small test print', I.fit, e => { const open = q => A.printer(q.id, 'fit'); if (L.length < 2) open(L[0]); else Workspace.menu(L.map(q => ({ t: q.name, sub: model(q), icon: I.printer, f: () => open(q) })), e.currentTarget, 'Which printer?'); })] : []));
}
$('pj-help').append(...HELP.filter(h => !h[4]).map(([t, sub, icon, f]) => line(t, sub, icon, f)));
// the button that was pressed is gone with the page: the keyboard and the screen reader go on at the title of what came, or at the tab of that page
const land = () => { const t = UI.tab === 'Item' && Workspace.wide && $('it-title') || $('t-' + UI.tab) || $('pane-' + UI.tab).querySelector('h2'); if (!t.matches('button')) t.tabIndex = -1; UI.focusOn(t); };
const go = (id, f) => $(id).addEventListener('click', () => { const was = UI.tab; f(); if (UI.tab !== was && !document.documentElement.classList.contains('intro-on')) land(); });
// after the introduction: at the title
new MutationObserver(() => { const a = document.activeElement; if (UI.tab === 'Home' && !document.documentElement.classList.contains('intro-on') && (!a || a === document.body || a.closest('#intro,#in3-top'))) $('h-home').focus({ preventScroll: true }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
go('go-own', () => { if (!plain()) G.plain(); UI.show('Item'); UI.top(); }); $('go-see').addEventListener('click', () => Intro.open());
// bins without a cabinet, in a drawer that is there already. A cabinet of one's own goes under My projects first
function bins() { if (!V('only_bins')) { const op = G.hooks.keep(), st = G.design.write(G.state); G.open({ ...st, preset: null, name: '', params: { ...st.params, only_bins: true } }, op, Project.mine || undefined); if (op) UI.kept(op.after.name); } }
go('go-bins', () => { bins(); UI.show('Item'); UI.top(); });
// (app.js has opened the example)
$('presets').addEventListener('click', e => { if (!e.target.closest('button') || !Project.now) return; Workspace.select({ type: 'cab', id: Project.now.active }, { force: true }); UI.top(); land(); });
go('fitprinter', () => $('printernow').click());
// the ways on from the introduction (intro.js): one's own design, the examples, or a design that it shows, in the words of a link. What is on the screen already stays, or goes under My projects
window.gfdStart = async (way, says) => {
  if (way !== 'open') { UI.show(way === 'examples' ? 'Home' : 'Item'); land(); return; }
  for (let i = 0; i < 400 && !(window.Project && Project.now && G.stamp); i++) await new Promise(r => setTimeout(r, 50));
  const hash = /^d-/.test(says) ? '#' + says : Plain.compact('#' + says, true).hash; if (/^#s-/.test(hash)) { G.hooks.take(await LinkModel.open(() => Arrange.decode(hash))); return; }
  const op = G.hooks.keep(); Project.receive(await LinkModel.open(() => ShareCode.find(hash)), op); UI.show('Item'); land(); if (op) UI.kept(op.after.name);
};
window.Home = { show, help, land };
}
