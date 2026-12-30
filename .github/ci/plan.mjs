// What this run has to test. Writes for the workflow: parts (the names of the parts for the matrix, from configurator/tests/parts.json) and tests (true, or false with the reason in why)
//   a pull request that changes only pages of text and pictures of the project: no
//   main, when exactly the same files have passed in a pull request of this repository: no. (The last job of such a run leaves a mark with the name of the files' tree.) The page is built and published all the same
//   everything else, and whenever something is unclear: yes
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const run = (c, ...a) => execFileSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 28 }).trim(), { GITHUB_REPOSITORY: repo, GITHUB_REPOSITORY_ID: id, GITHUB_EVENT_NAME: event, GITHUB_OUTPUT: out } = process.env;
const TEXT = /^(README\.md|CONTRIBUTING\.md|THIRD_PARTY\.md|LICENSE|LICENSES\/.*|docs\/.*|checks\/README\.md|\.github\/(ISSUE_TEMPLATE\/.*|pull_request_template\.md))$/;
let tests = true, why = 'everything is tested';
if (event === 'pull_request') {
  // (what is checked out is the pull request put onto its target; the first parent is the target)
  const files = run('git', 'diff', '--name-only', '--no-renames', '-z', 'HEAD^1', 'HEAD').split('\0').filter(Boolean); console.log(files.slice(0, 100).join('\n'));
  if (files.length && files.every(f => TEXT.test(f))) { tests = false; why = 'only pages of text and pictures of the project have changed'; }
} else if (event === 'push') {
  const tree = run('git', 'rev-parse', 'HEAD^{tree}');
  try {
    const { artifacts } = JSON.parse(run('gh', 'api', `repos/${repo}/actions/artifacts?name=tested-${tree}&per_page=100`)), one = artifacts.find(a => !a.expired && String(a.workflow_run.repository_id) === id && String(a.workflow_run.head_repository_id) === id);
    if (one) { tests = false; why = `exactly these files have passed all tests before: https://github.com/${repo}/actions/runs/${one.workflow_run.id}`; }
  } catch (e) { console.log(`no answer about earlier runs, so everything is tested: ${e.message.slice(0, 300)}`); }
}
const parts = Object.keys(JSON.parse(fs.readFileSync('configurator/tests/parts.json')).parts).filter(p => !/^(quick|build)$/.test(p));
console.log(`tests: ${tests} (${why}); parts: ${parts.join(', ')}`); if (out) fs.appendFileSync(out, `tests=${tests}\nwhy=${why}\nparts=${JSON.stringify(parts)}\n`);
