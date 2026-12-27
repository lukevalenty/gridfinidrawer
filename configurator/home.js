// Home: "What would you like to do?" The ways into the page, each by its name, and one button to go on with what is there. The steps themselves are in ui.js.
//   Home.show()     brings its words up to date
//   gfdStart(way)   'picture' or 'design': where the introduction lets people go on
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, V = n => G.value(n);
// the design on screen in a few words; plain: nobody has done anything with it yet
const plain = () => G.plainOne && !V('only_bins'), named = () => G.state.name || (G.example() || {}).name || (V('only_bins') ? 'your bins' : 'your cabinet');
function show() {
  const p = plain(); $('goonbar').hidden = p;
  const many = window.Desk && G.hooks.several && G.hooks.several();
  $('goonname').textContent = `Go on with ${many ? Project.title : named()}`; $('goonwhat').textContent = p ? '' : many ? Desk.words(Project.now) : Designs.words(G.state).size;
  $('ownname').textContent = p ? 'Design your own' : 'Design a new one'; $('ownwhat').textContent = p ? 'Choose the size, drawers and colors' : 'It starts as a plain cabinet';
}
// the button that was pressed is gone with Home: the keyboard and the screen reader go on at the step, or at the title of the page
const land = () => { const t = $('t-' + UI.tab) || $('pane-' + UI.tab).querySelector('h2'); if (!t.matches('button')) t.tabIndex = -1; UI.focusOn(t); };
const go = (id, f) => $(id).addEventListener('click', () => { const was = UI.tab; f(); if (UI.tab !== was && !document.documentElement.classList.contains('intro-on')) land(); });
// after the introduction: at the question
new MutationObserver(() => { const a = document.activeElement; if (UI.tab === 'Home' && !document.documentElement.classList.contains('intro-on') && (!a || a === document.body || a.closest('#intro,#in3-top'))) $('h-home').focus({ preventScroll: true }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
go('goon', () => { if (window.Workspace && !Workspace.wide && G.hooks.several && G.hooks.several() && UI.last === 'Drawers') UI.show('Item'); else UI.show(UI.last); }); go('go-photo', () => UI.show('Photo')); go('go-designs', () => UI.show('Designs')); go('go-all', () => UI.show('All')); go('go-intro', () => Intro.open());
go('go-own', () => { if (!plain()) G.plain(); UI.show('Drawers'); UI.top(); });
// bins without a cabinet, in a drawer that is there already. A cabinet of one's own goes under My designs first
function bins() { if (!V('only_bins')) { const op = G.hooks.keep(), st = G.design.write(G.state); G.open({ ...st, preset: null, name: '', params: { ...st.params, only_bins: true } }, op, G.state.chosen ? G.state.bed : undefined); if (op) UI.kept(op.after.name); } }
go('go-bins', () => { bins(); UI.show('Bins'); UI.top(); });
go('go-measure', () => BinsUI.measure());
go('fitprinter', () => $('printernow').click());
// the two ways on at the end of the introduction (intro.js): a picture first, or one's own design. What is on the screen already stays
window.gfdStart = way => { UI.show(way === 'picture' ? 'Photo' : 'Drawers'); land(); };
window.Home = { show };
}
