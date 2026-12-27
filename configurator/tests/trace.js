// Loaded before a test that run.js starts: writes down which files of the project it reads, looks for or lists, also in its own child processes and for a browser. With them run.js knows what a test depends on.
'use strict';
const fs = require('fs'), path = require('path'), { fileURLToPath } = require('url'), OUT = process.env.GFD_TRACE, ROOT = path.resolve(__dirname, '../..') + path.sep, seen = new Set();
const note = (f, how = '') => { try { if (f instanceof URL || /^file:/.test(f)) f = fileURLToPath(f); if (typeof f !== 'string') return; f = path.resolve(f); if (f.startsWith(ROOT) && !/[\\/](\.git|node_modules|__pycache__)([\\/]|$)/.test(f)) seen.add(how + f.slice(ROOT.length)); } catch (_) { /* not a file */ } };
if (OUT) {
  try { fs.appendFileSync(OUT, `@${Math.round(performance.timeOrigin)}\n`); } catch (_) { /* the runner is gone */ }
  for (const o of [fs, fs.promises]) for (const [k, how] of [['readFile', ''], ['readFileSync', ''], ['createReadStream', ''], ['open', ''], ['openSync', ''], ['existsSync', ''], ['stat', ''], ['statSync', ''], ['access', ''], ['accessSync', ''], ['readdir', '/'], ['readdirSync', '/'], ['cpSync', ''], ['copyFileSync', '']]) { const was = o[k]; if (typeof was !== 'function') continue; o[k] = Object.assign(function (f, ...a) { note(f, how); return was.call(this, f, ...a); }, was); }
  require('module').registerHooks({ load(url, c, next) { note(url); return next(url, c); } });
  process.on('exit', () => { try { fs.appendFileSync(OUT, [...seen].join('\n') + '\n'); } catch (_) { /* the runner is gone */ } });
}
