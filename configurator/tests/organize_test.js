// "Take a picture. Get it organized.": what an assistant in a plain chat reads (organize.txt), and the ways to it on the page (photo.js).
//   node configurator/tests/organize_test.js
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), at = f => path.join(__dirname, '..', f), read = f => fs.readFileSync(at(f), 'utf8');
const T = require('../../tools/cabinet.js'), bad = [], no = t => bad.push(t); let n = 0;
try { execFileSync('node', [at('agents.mjs'), '--check'], { stdio: 'pipe' }); } catch (e) { no(String(e.stderr || e).trim()); }
const talk = read('organize.txt'), photo = read('photo.js'), page = read('index.html');
// every link in it opens as it is, with nothing changed or left out
const links = talk.match(/https:\/\/\S+\/#\S+/g) || []; if (links.length < 3) no('organize.txt has lost its links.');
for (const l of links) { n++; const a = T.check(l); if (!a.ok) no(`organize.txt: ${l}\n    ${[...a.changed, ...a.problems].join('\n    ')}`); }
// every word for a bin means a bin of the size that stands beside it
const Things = require('../things.js'), Words = require('../binwords.js');
for (const [, w, s] of talk.matchAll(/`([^`]+)` (\d+x\d+)[,.]/g)) { n++; const q = Words.phrase(w); if (!q || q.why || Things.least(q.q).join('x') !== s) no(`organize.txt: “${w}” is not a bin of ${s} squares`); }
// short enough that a chat reads all of it, and in plain American English
n += 3; const words = talk.split(/\s+/).length; if (words > 1300) no(`organize.txt has ${words} words. A chat has to read all of it.`);
const plain = (what, t) => { for (const r of [/\bcolour|\bgrey\b|centre\b|organis/i, /AI planning/i, /storage for (your )?gridfinity/i, /—/]) if (r.test(t)) no(`${what} has “${r.exec(t)[0]}” in it`); };
plain('organize.txt', talk); plain('photo.js', photo.replace(/\/\/.*$/gm, '')); plain('The page', page.replace(/<!--[\s\S]*?-->/g, ''));
// the message names this file, at both places
for (const w of ['configurator/organize.txt', 'raw.githubusercontent.com/lukevalenty/gridfinidrawer/main/', '${page}organize.txt']) { n++; if (!photo.includes(w)) no(`photo.js does not name ${w}`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Take a picture: ${n} checks, organize.txt has ${words} words`);
