// Makes configurator/bins_layout.js from model/lib/bins_layout.scad, so that the page, scripts and the model all work out a bin's size with the same lines. Run by build.sh.
// Not a whole OpenSCAD: only functions and constants made of numbers, texts, lists, let, ? :, for / if / each in lists, operators, and the functions in LIB. It stops with the line number at anything else.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), IN = path.join(HERE, '../model/lib/bins_layout.scad'), OUT = path.join(HERE, 'bins_layout.js');

export function translate(src) {
  const T = []; let line = 1;
  const re = /(\s+)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\d+\.?\d*(?:e-?\d+)?|\.\d+)|("(?:[^"\\]|\\.)*")|([A-Za-z_$][\w$]*)|(<=|>=|==|!=|&&|\|\||[-+*\/%<>!?:=()[\],;])/y;
  for (let at = 0; at < src.length;) { re.lastIndex = at; const m = re.exec(src); if (!m) throw new Error(`line ${line}: ${JSON.stringify(src.slice(at, at + 12))}`); at = re.lastIndex; if (m[3]) T.push(['n', String(+m[3]), line]); else if (m[4]) T.push(['s', m[4], line]); else if (m[5]) T.push(['w', m[5], line]); else if (m[6]) T.push(['o', m[6], line]); line += (m[0].match(/\n/g) || []).length; }
  let i = 0; const peek = (v, k = 0) => T[i + k] && T[i + k][0] !== 's' && T[i + k][1] === v, bad = w => { throw new Error(`line ${T[i] ? T[i][2] : 'end'}: ${w}, found ${T[i] && T[i][1]}`); }, eat = v => { if (!peek(v)) bad('expected ' + v); i++; }, take = v => peek(v) && ++i;
  const name = () => { if (!T[i] || T[i][0] !== 'w') bad('expected a name'); return id(T[i++][1]); }, id = n => 'v_' + n, LIB = ['len', 'max', 'min', 'floor', 'ceil', 'round', 'abs', 'sqrt', 'sin', 'cos', 'tan', 'str', 'concat', 'is_list', 'is_num'];
  // the names in one let; the same name may come again with a new value
  const sets = (l, end) => { let o = ''; while (!peek(l)) { const n = name(); eat('='); o += `const ${n} = ${expr()}; `; if (!take(',')) break; } eat(l); return o; };
  function expr() { const c = or(); if (!take('?')) return c; const a = expr(); eat(':'); const b = expr(); return `(${c} ? ${a} : ${b})`; }
  const left = (next, ops) => () => { let a = next(); for (;;) { const o = Object.keys(ops).find(k => peek(k)); if (!o) return a; i++; a = ops[o](a, next()); } };
  const un = () => take('-') ? `neg(${un()})` : take('+') ? un() : take('!') ? `!(${un()})` : post();
  const mul = left(un, { '*': (a, b) => `mul(${a}, ${b})`, '/': (a, b) => `div(${a}, ${b})`, '%': (a, b) => `(${a} % ${b})` }), add = left(mul, { '+': (a, b) => `add(${a}, ${b})`, '-': (a, b) => `sub(${a}, ${b})` });
  const cmp = left(add, { '<=': (a, b) => `(${a} <= ${b})`, '>=': (a, b) => `(${a} >= ${b})`, '<': (a, b) => `(${a} < ${b})`, '>': (a, b) => `(${a} > ${b})` }), eq = left(cmp, { '==': (a, b) => `same(${a}, ${b})`, '!=': (a, b) => `!same(${a}, ${b})` });
  const and = left(eq, { '&&': (a, b) => `(${a} && ${b})` }), or = left(and, { '||': (a, b) => `(${a} || ${b})` });
  function post() { let a = atom(); while (take('[')) { const k = expr(); eat(']'); a = `${a}[${k}]`; } return a; }
  function args() { const o = []; while (!peek(')')) { o.push(expr()); if (!take(',')) break; } eat(')'); return o; }
  function atom() {
    const t = T[i]; if (!t) bad('expected something');
    if (t[0] === 'n' || t[0] === 's') { i++; return t[1]; }
    if (take('(')) { const e = expr(); eat(')'); return `(${e})`; }
    if (take('[')) return list();
    if (t[0] !== 'w') bad('expected something'); i++;
    if (t[1] === 'true' || t[1] === 'false') return t[1];
    if (t[1] === 'let') { eat('('); const s = sets(')'); return `(() => { ${s}return ${expr()}; })()`; }
    if (take('(')) { if (LIB.includes(t[1])) return `L.${t[1]}(${args().join(', ')})`; if (/^bn_/.test(t[1])) return `${id(t[1])}(${args().join(', ')})`; i--; bad(t[1] + ' is not known here'); }
    return id(t[1]);
  }
  // a list: plain elements, or ones with for, if, each, let in front
  const special = () => peek('for') || peek('if') || peek('each') || peek('let') && looksList();
  // is there a for / if / each behind this let( ... )?
  function looksList() { let k = i + 1, d = 0; for (;; k++) { if (T[k][1] === '(' || T[k][1] === '[') d++; if (T[k][1] === ')' || T[k][1] === ']') d--; if (d === 0) break; } const n = T[k + 1]; return n[0] === 'w' && ['for', 'if', 'each'].includes(n[1]); }
  function range() { if (peek('[')) { const from = i; i++; const a = expr(); if (take(':')) { const b = expr(); if (take(':')) { const c = expr(); eat(']'); return `rng(${a}, ${b}, ${c})`; } eat(']'); return `rng(${a}, 1, ${b})`; } i = from; } return expr(); }
  function element() {
    if (take('for')) { eat('('); let o = '', n = 0; while (!peek(')')) { const v = name(); eat('='); o += `for (const ${v} of ${range()}) { `; n++; if (!take(',')) break; } eat(')'); return o + element() + ' }'.repeat(n); }
    if (take('if')) { eat('('); const c = expr(); eat(')'); const a = element(); return `if (${c}) { ${a} }${take('else') ? ` else { ${element()} }` : ''}`; }
    if (take('each')) { if (peek('for') || peek('if') || peek('each')) return element(); if (peek('let')) { const from = i; i++; eat('('); const s = sets(')'); const e = expr(); return `{ ${s}o.push(...${e}); }`; } return `o.push(...${expr()});`; }
    if (peek('let')) { i++; eat('('); const s = sets(')'); return `{ ${s}${element()} }`; }
    return `o.push(${expr()});`;
  }
  function list() { const P = []; let fancy = false; while (!peek(']')) { if (special()) { fancy = true; P.push(element()); } else P.push(`o.push(${expr()});`); if (!take(',')) break; } eat(']'); return fancy ? `(() => { const o = []; ${P.join(' ')} return o; })()` : `[${P.map(p => p.slice(7, -2)).join(', ')}]`; }
  const out = [], names = [];
  while (i < T.length) {
    if (take(';')) continue;
    if (take('function')) { const n = T[i][1], f = name(); eat('('); const a = []; while (!peek(')')) { const p = name(); a.push(take('=') ? `${p} = ${expr()}` : p); if (!take(',')) break; } eat(')'); eat('='); out.push(`function ${f}(${a.join(', ')}) { return ${expr()}; }`); eat(';'); names.push(n); }
    else { const n = T[i][1], f = name(); eat('='); out.push(`const ${f} = ${expr()};`); eat(';'); names.push(n); }
  }
  return `// Made by scad2js.mjs from model/lib/bins_layout.scad. Do not change it here.
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
(function (root) {
'use strict';
const R = Math.PI / 180, map = (a, b, f) => typeof a === 'number' && typeof b === 'number' ? f(a, b) : Array.isArray(a) ? a.map((x, i) => map(x, Array.isArray(b) ? b[i] : b, f)) : b.map(x => map(a, x, f));
const add = (a, b) => map(a, b, (x, y) => x + y), sub = (a, b) => map(a, b, (x, y) => x - y), mul = (a, b) => map(a, b, (x, y) => x * y), div = (a, b) => map(a, b, (x, y) => x / y), neg = a => map(a, -1, (x, y) => x * y);
const same = (a, b) => Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : a === b, flat = a => a.length === 1 && Array.isArray(a[0]) ? a[0] : a;
const rng = (a, s, b) => { const o = []; if (s > 0 ? a > b : a < b) return o; for (let k = 0, n = Math.floor((b - a) / s + 1e-9); k <= n; k++) o.push(a + k * s); return o; };
const word = v => typeof v === 'number' ? String(+v.toPrecision(6)) : Array.isArray(v) ? '[' + v.map(x => typeof x === 'string' ? JSON.stringify(x) : word(x)).join(', ') + ']' : String(v);
const L = { len: a => a.length, max: (...a) => Math.max(...flat(a)), min: (...a) => Math.min(...flat(a)), floor: Math.floor, ceil: Math.ceil, round: x => Math.sign(x) * Math.round(Math.abs(x)), abs: Math.abs, sqrt: Math.sqrt, sin: a => Math.sin(a * R), cos: a => Math.cos(a * R), tan: a => Math.tan(a * R), str: (...a) => a.map(word).join(''), concat: (...a) => [].concat(...a), is_list: Array.isArray, is_num: a => typeof a === 'number' };
${out.join('\n')}
const api = { ${names.map(n => `${n.replace(/^bn_/, '')}: v_${n}`).join(', ')} };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BinsLayout = api;
})(typeof self !== 'undefined' ? self : this);
`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { fs.writeFileSync(OUT, translate(fs.readFileSync(IN, 'utf8'))); console.log('bins_layout.js'); }
