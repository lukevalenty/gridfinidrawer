// What the drawers of one cabinet have in common, and which of them differ: the orange dot in the list (tree.js) and beside a setting (ui.js). The same for the bins of one drawer.
//   Shared.drawers(L, paint, bed)  -> { slides, pull, color, label }, each { ks: the drawers that have a choice, value: what they share ('' : nothing), odd: the drawers that differ }
//   Shared.bins(list, style)       -> { color, ink, light }, the same with the numbers of the bins
//   Shared.only(S, k)              -> in what drawer or bin k differs: [name of the setting]
// Nothing about this is saved: it is worked out from the drawers, so an old link shows it too.
'use strict';
window.Shared = (() => {
// Shared is what more than half of them have; with two halves the one that new drawers get (usual), if it is one of them. Ten fronts in ten colors share nothing, and none of them gets a dot
function share(ks, of, usual) {
  const m = new Map(); for (const k of ks) { const v = of(k); m.set(v, (m.get(v) || 0) + 1); }
  const top = [...m].sort((a, b) => b[1] - a[1])[0], half = [...m].filter(x => x[1] * 2 === ks.length).map(x => x[0]), value = ks.length < 2 || !top ? '' : top[1] * 2 > ks.length ? top[0] : half.includes(usual) ? usual : '', some = ks.length > 1 && (top && top[1] * 2 > ks.length || half.includes(usual));
  return { ks, value, some, odd: some ? ks.filter(k => of(k) !== value) : [] };
}
function drawers(L, paint, bed, usual = {}) {
  // (the handle that was chosen: where the fold-out one does not fit, the standard one is no choice of anybody)
  const all = L.map((_, k) => k), color = k => Paint.filament(paint, Paint.front(k), 'body', bed);
  const label = k => ['body', 'text'].map(w => Paint.filament(paint, Paint.label(k), w, bed)).join('\n'), has = usual.label_holder !== false;
  return { slides: share(all.filter(k => L[k].v !== Drawers.SLIM), k => L[k].slides, usual.drawer_slides), pull: share(all.filter(k => L[k].type === 'bins'), k => L[k].wish, usual.handle_style), color: share(all, color, Paint.filament(paint, 'drawer_face', 'body', bed)), label: share(has ? all : [], label, ['body', 'text'].map(w => Paint.filament(paint, 'labels', w, bed)).join('\n')) };
}
function bins(list, style) {
  const all = list.map((_, i) => i), get = (i, key) => Things.find(list[i][6], key) || 0;
  return { color: share(all, i => get(i, 'color') || '', ''), ink: share(style === 'color' ? all : [], i => get(i, 'ink') || '', ''), light: share(all.filter(i => BinsLayout.can_light.includes(list[i][0])), i => get(i, 'light') ? 1 : 0, 0) };
}
const only = (S, k) => Object.keys(S).filter(n => S[n].odd.includes(k));
const PULL = { original: 'Standard', flip_pull: 'Folds out', none: 'None' }, SLIDES = { sliders: 'With sliders', simple: 'Simple' };
// a value in a word or two, as its button says it; and in a sentence: "Washers has a fold-out handle now."
const word = (n, v) => n === 'pull' ? PULL[v] : n === 'slides' ? SLIDES[v] : n === 'color' ? (Filaments.get(v) || {}).name || '' : n === 'label' ? v ? (([a, b]) => `${a}, words ${b}`)(v.split('\n').map(c => Filaments.get(c).name)) : '' : n === 'light' ? v ? 'Hollow feet' : 'Flat floor' : '';
const has = (n, v) => n === 'pull' ? { original: 'has the standard handle', flip_pull: 'has a fold-out handle', none: 'has no handle' }[v] : n === 'slides' ? v === 'sliders' ? 'has sliders' : 'has no sliders' : n === 'label' ? 'has its own label color' : `is ${word('color', v)}`;
const NAMES = { slides: 'how it slides', pull: 'the handle', color: 'the color', label: 'the color of the label', ink: 'the color of the words', light: 'the floor' };
// for the list and for a screen reader: "Different here: the handle, the color"
const say = names => `Different here: ${names.map(n => NAMES[n]).join(', ')}`;
return { drawers, bins, only, word, has, say, NAMES };
})();
