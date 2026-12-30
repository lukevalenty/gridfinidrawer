// The last word of a run: every job it needs has succeeded, or was left out for a reason that plan.mjs gave. NEEDS: the results of the jobs, from the workflow. Anything else, also a job that was cancelled, is a failure
import fs from 'node:fs';
const needs = JSON.parse(process.env.NEEDS), sum = process.env.GITHUB_STEP_SUMMARY, say = t => { console.log(t); if (sum) fs.appendFileSync(sum, t + '\n'); }, { tests, why } = (needs.plan || {}).outputs || {}, local = JSON.parse(fs.readFileSync('configurator/tests/parts.json')).local;
const wrong = ['plan', 'quick', 'build', 'tests'].filter(j => !needs[j] || needs[j].result !== 'success' && !(j === 'tests' && needs[j].result === 'skipped' && tests === 'false' && needs.plan.result === 'success'));
say(wrong.length ? `**Not passed:** ${wrong.map(j => `${j} (${needs[j] ? needs[j].result : 'missing'})`).join(', ')}` : tests === 'false' ? `Passed. The long tests were left out: ${why}` : 'Passed, all parts.');
say(`\nNot run on GitHub, only on the maintainer's computer before a release:\n`); for (const [n, w] of Object.entries(local)) say(`- ${n}: ${w}`);
process.exit(wrong.length ? 1 : 0);
