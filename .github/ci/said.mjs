// said.mjs FOLDER: what run.js wrote to FOLDER (OUT) as a table for the summary of the job, with the last lines of every test that failed
import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2], sum = process.env.GITHUB_STEP_SUMMARY, say = t => sum ? fs.appendFileSync(sum, t + '\n') : console.log(t);
let list = null; try { list = JSON.parse(fs.readFileSync(path.join(dir, 'results.json'))); } catch { /* it did not get to the end */ }
if (!list) say('The tests did not get to their end. The log of the step says why.'); else {
  say(`${list.filter(r => r.ok).length} of ${list.length} tests passed.\n\n| Test | | Seconds |\n|---|---|---|`); for (const r of [...list].sort((a, b) => a.ok - b.ok || b.s - a.s)) say(`| ${r.name} | ${r.ok ? 'passed' : '**FAILED**'} | ${r.s} |`);
  for (const r of list.filter(r => !r.ok)) { const t = fs.readFileSync(path.join(dir, r.name), 'utf8').trim().split('\n').slice(-25).join('\n').slice(-6000); say(`\n**${r.name}** (alone: \`node configurator/tests/run.js full ${r.name}\`)\n\n~~~~\n${t.replace(/~~~~/g, '~ ~ ~')}\n~~~~`); console.log(`::error title=${r.name}::${t.split('\n').slice(-6).join('\n').replace(/%/g, '%25').replace(/\r/g, '').replace(/\n/g, '%0A')}`); }
}
