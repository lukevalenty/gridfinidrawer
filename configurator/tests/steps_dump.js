// Writes down what the instructions and "Something broke?" show, for checks/check_steps.py: every piece, and every step with what stands there and the ways of what moves.
//   node steps_dump.js FOLDER [name ...]      the designs of instructions_cases.js; for each of them FOLDER/<number>.json and .bin
'use strict';
const path = require('path'), fs = require('fs'), { open } = require('./chrome.js'), DESIGNS = require('./instructions_cases.js'), [,, OUT, ...only] = process.argv;
const inPage = async (bed, use, params) => {
  const G = gfd, I = Instructions; G.open({ v: 2, defaults: ShareCode.DEFAULTS.length - 1, use, load: 'medium', bed, chosen: true, params }, ''); const d = I.design(G), kit = await I.build(d), X = I.steps(d, kit), l = Repair.list(d, kit), seen = new Set(), steps = [];
  const slim = q => ({ m: q.mesh, at: q.at }), add = (what, s) => { const o = { done: s.done.map(slim), still: s.still.map(slim), move: s.move.map(m => ({ pieces: m.pieces.map(slim), path: m.path, turn: m.turn || 0 })) }, key = JSON.stringify(o); if (!s.move.length || seen.has(key)) return; seen.add(key); steps.push({ id: what + s.id, ...o }); };
  for (const s of X.steps) add('', s); for (const t of l.tiles) for (const k of t.ks.length ? t.ks : [undefined]) for (const s of Repair.path(d, kit, t.id, k).steps) add(t.id + ': ', s); for (const c of l.cases) for (const s of Repair.path(d, kit, c.id).steps) add(c.id + ': ', s);
  const used = new Set(steps.flatMap(s => [...s.done, ...s.still, ...s.move.flatMap(m => m.pieces)].map(q => q.m))), parts = [];
  for (const [id, g] of kit.mesh) { if (!used.has(id)) continue; const n = new TextEncoder().encode(id.padEnd(Math.ceil(id.length / 4) * 4)); parts.push(new Uint32Array([n.length, g.position.length / 3, g.index.length / 3]), n, g.position, Uint32Array.from(g.index)); }
  const bytes = new Uint8Array(await new Blob(parts).arrayBuffer()); let b = ''; for (let i = 0; i < bytes.length; i += 32768) b += String.fromCharCode(...bytes.subarray(i, i + 32768)); window.dumped = btoa(b); I.forget(); return { steps, size: window.dumped.length };
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const web = await open({ dir: path.join(__dirname, '..') }), { send, run, until } = web.first; let bad = 0;
  try {
    await send('Runtime.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" }); await send('Page.navigate', { url: web.url });
    if (!await until("window.gfd && gfd.state && window.Repair && gfd.engine !== 'loading'", 90)) throw new Error('the page did not load');
    for (const [i, [name, d]] of Object.entries(DESIGNS).entries()) { if (only.length && !only.some(o => name.startsWith(o))) continue; const r = await run(`(${inPage})(...${JSON.stringify(d.slice(0, 3))})`); let t = ''; for (let k = 0; k < r.size; k += 4e6) t += await run(`dumped.slice(${k},${k + 4e6})`); fs.writeFileSync(`${OUT}/${i}.bin`, Buffer.from(t, 'base64')); fs.writeFileSync(`${OUT}/${i}.json`, JSON.stringify({ name, steps: r.steps })); }
  } catch (e) { bad = 1; console.log('BAD', e.message); } finally { await web.close(); } process.exit(bad);
})();
