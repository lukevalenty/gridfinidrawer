// organize.txt: what an assistant in a plain chat reads that helps with a messy place. The page does not lead there any more, but messages that people have name it, so it has to stay and be right.
//   node configurator/tests/organize_test.js
'use strict';
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, '..', f), read = f => fs.readFileSync(at(f), 'utf8');
const T = require('../../tools/cabinet.js'), bad = [], no = t => bad.push(t); let n = 0;
const talk = read('organize.txt'), page = read('index.html');
// every link in it opens as it is, with nothing changed or left out
const links = talk.match(/https:\/\/\S+\/#\S+/g) || []; if (links.length < 3) no('organize.txt has lost its links.');
for (const l of links) { n++; const a = T.check(l); if (!a.ok) no(`organize.txt: ${l}\n    ${[...a.changed, ...a.problems].join('\n    ')}`); }
// every word for a bin means a bin of the size that stands beside it
const Things = require('../things.js'), Words = require('../binwords.js');
for (const [, w, s] of talk.matchAll(/`([^`]+)` (\d+x\d+)[,.]/g)) { n++; const q = Words.phrase(w); if (!q || q.why || Things.least(q.q).join('x') !== s) no(`organize.txt: “${w}” is not a bin of ${s} squares`); }
// short enough that a chat reads all of it, and in plain American English
n += 3; const words = talk.split(/\s+/).length; if (words > 1300) no(`organize.txt has ${words} words. A chat has to read all of it.`);
const plain = (what, t) => { for (const r of [/\bcolour|\bgrey\b|centre\b|organis/i, /AI planning/i, /storage for (your )?gridfinity/i, /—/]) if (r.test(t)) no(`${what} has “${r.exec(t)[0]}” in it`); };
plain('organize.txt', talk); plain('The page', page.replace(/<!--[\s\S]*?-->/g, ''));
// nothing that visitors see asks for a picture of their things: it is not ready yet
const asks = /\b(take|send|choose|add) (a|your) (picture|photo)|with a photo|organize-from-photos|get it organized/i;
for (const f of ['index.html', 'home.js', 'seek.js', 'intro.js', 'llms.txt', 'llms-full.txt', 'organize.txt', '../README.md']) { n++; const m = asks.exec(read(f)); if (m) no(`${f} still says “${m[0]}”`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`A messy place: ${n} checks, organize.txt has ${words} words`);
