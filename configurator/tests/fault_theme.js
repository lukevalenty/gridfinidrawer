// A theme that throws on purpose, for theme_fault_test.js: fine on three drawers, on any other number it fails in the place its choice names. Never part of the page.
(function (root) { 'use strict';
const T = root.Themes, trip = (q, at) => { if (q.n !== 3 && q.k.at === at) throw new Error(`broken on purpose in ${['parts', 'front', 'handle', 'heights'][at]}`); };
T.add({ id: 'faulty', name: 'Faulty', line: 'Fails on purpose.', room: 'maker', kind: ['lines'], tags: [], handle: 'pattern', scoop: 'plain', side: false, top: false, pals: [{ n: 'One', c: ['10202', '10605'] }],
  knobs: [{ id: 'at', name: 'Where', choices: ['Parts', 'Front', 'Handle', 'Heights'], def: 0 }],
  parts: q => { trip(q, 0); return { cabinet: 0, face: 0, handle: 1, label: 1, ink: 0, inside: 0 }; },
  front(X, q) { trip(q, 1); if (q.on === 'handle' || (q.part || '') === 'handle') trip(q, 2); for (let x = 3; x < q.W; x += 12) X.rect(x, 0, 6, q.H, 1); },
  raise: q => { trip(q, 3); return { 1: ['flat', .5] }; } });
})(typeof self !== 'undefined' ? self : globalThis);
