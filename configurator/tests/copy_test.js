// "Copy all settings for OpenSCAD": a label from someone else's link must stay a label when the copied text is pasted into a shell.
//   node configurator/tests/copy_test.js
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const { copyText } = require('../customizer.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gfd-copy-')), hit = path.join(dir, 'hit'), out = path.join(dir, 'args');
const labels = ["Mom's", `'; touch ${hit}; '`, `$(touch ${hit})`, `\`touch ${hit}\``, `"; touch ${hit}; "`, `\\'; touch ${hit} #`, `a\n touch ${hit}\n`, `"$(touch ${hit})"`, `\\"; touch ${hit}; \\"`, `!!`, `\u001b[201~\ntouch ${hit}\n`];
fs.writeFileSync(path.join(dir, 'openscad'), `#!/bin/sh\nprintf '%s\\0' "$@" > ${out}\n`, { mode: 0o755 });
let bad = 0; const fail = (what, l) => { bad++; console.log('FAIL', what, JSON.stringify(l)); };
for (const sh of ['/bin/sh', '/bin/bash', '/bin/zsh'].filter(f => fs.existsSync(f))) for (const l of labels) {
  const values = { drawer_labels: [l, 'b'], maker: l, n: 3 }, { json, cli } = copyText({ maker: l }, values);
  const run = text => { try { execFileSync(sh, ['-c', text], { cwd: dir, env: { PATH: dir + ':/usr/bin:/bin' }, stdio: 'ignore' }); } catch (_) { } };
  if (JSON.parse(json).parameterSets.configurator.maker !== l) fail('the file does not give the label back', l);
  if (cli.includes('\n')) fail('more than one line', l);
  fs.rmSync(out, { force: true }); run(cli);
  const args = fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\0') : [];
  if (args.length !== 12 || args[3] !== `maker=${JSON.stringify(l)}`) fail('the command line does not give the label back', l);
  run(json); for (const line of json.split('\n')) run(line);
  if (fs.existsSync(hit)) { fail('a label ran a command in ' + sh, l); fs.rmSync(hit); }
}
fs.rmSync(dir, { recursive: true, force: true });
if (bad) process.exit(1);
console.log(`Copied settings: ${labels.length} hostile labels stay labels.`);
