// Home: "What would you like to do?" The ways into the page, each by its name, and one button to go on with what is there. The pages themselves are in ui.js.
//   Home.show()     brings its words up to date
//   gfdStart(way)   'design', 'examples' or 'open': where the introduction lets people go on
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, V = n => G.value(n);
// the design on screen in a few words; plain: nobody has done anything with it yet
const plain = () => G.plainOne && !V('only_bins'), named = () => G.state.name || (G.example() || {}).name || (V('only_bins') ? 'your bins' : 'your cabinet');
function show() {
  const p = plain(); $('goonbar').hidden = p; $('go-spare').hidden = !Project.now || !Project.now.cols.length;
  const many = window.Desk && G.hooks.several && G.hooks.several();
  $('goonname').textContent = `Go on with ${many ? Project.title : named()}`; $('goonwhat').textContent = p ? '' : many ? Desk.words(Project.now) : Designs.words(G.state).size;
  $('ownname').textContent = p ? 'Design your own' : 'Design a new one'; $('ownwhat').textContent = p ? 'Choose the size, drawers and colors' : 'It starts as a plain cabinet';
}
// the button that was pressed is gone with Home: the keyboard and the screen reader go on at the button of that page, or at its title
const land = () => { const t = Workspace.wide && UI.tab === 'Item' && $('it-title') || $('t-' + UI.tab) || $('pane-' + UI.tab).querySelector('h2'); if (!t.matches('button')) t.tabIndex = -1; UI.focusOn(t); };
const go = (id, f) => $(id).addEventListener('click', () => { const was = UI.tab; f(); if (UI.tab !== was && !document.documentElement.classList.contains('intro-on')) land(); });
// after the introduction: at the question
new MutationObserver(() => { const a = document.activeElement; if (UI.tab === 'Home' && !document.documentElement.classList.contains('intro-on') && (!a || a === document.body || a.closest('#intro,#in3-top'))) $('h-home').focus({ preventScroll: true }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
go('goon', () => UI.show(UI.last)); go('go-designs', () => UI.show('Designs')); go('go-all', () => UI.show('All')); $('go-spare').addEventListener('click', () => Spare.project()); go('go-intro', () => Intro.open());
go('go-own', () => { if (!plain()) G.plain(); UI.show('Item'); UI.top(); });
// bins without a cabinet, in a drawer that is there already. A cabinet of one's own goes under My projects first
function bins() { if (!V('only_bins')) { const op = G.hooks.keep(), st = G.design.write(G.state); G.open({ ...st, preset: null, name: '', params: { ...st.params, only_bins: true } }, op, Project.mine || undefined); if (op) UI.kept(op.after.name); } }
go('go-bins', () => { bins(); UI.show('Item'); UI.top(); });
go('fitprinter', () => $('printernow').click());
// the ways on from the introduction (intro.js): one's own design, the examples, or a design that it shows, in the words of a link. What is on the screen already stays, or goes under My projects
window.gfdStart = async (way, says) => {
  if (way !== 'open') { UI.show(way === 'examples' ? 'Home' : 'Item'); land(); return; }
  for (let i = 0; i < 400 && !(window.Project && Project.now && G.stamp); i++) await new Promise(r => setTimeout(r, 50));
  const hash = /^d-/.test(says) ? '#' + says : Plain.compact('#' + says, true).hash; if (/^#s-/.test(hash)) { G.hooks.take(await LinkModel.open(() => Arrange.decode(hash))); return; }
  const op = G.hooks.keep(); Project.receive(await LinkModel.open(() => ShareCode.find(hash)), op); UI.show('Item'); land(); if (op) UI.kept(op.after.name);
};
window.Home = { show };
}
