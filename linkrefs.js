// The short links from epoch 1 on. linkmodel.js has the coder, the tables and epoch 0; this file has the rules.
//
// WHAT IT DOES. An arrangement is a tree: cabinets, their size, drawers, colors, settings, labels, words, letters. Whatever comes next can start from anything like it that this link has
//   already said, at every level: a whole group of settings, one drawer, one value, one letter. Nothing points anywhere. Instead every earlier cabinet, drawer and label votes for what
//   comes next, with more weight the better it was right so far, and what is voted for costs next to nothing. A cabinet can be like one in its size, like another in its colors.
//   So nothing is said twice, no matter where it stood, and a pattern that goes on (M3, M4, M5; 1-10, 11-20) costs little too.
// LABELS are most of a link. choose() guesses them letter by letter: what usually follows (from linkwords.js, 2000 cabinets with typical labels, and from this link), what stands in the label
//   below, in the same drawer of the cabinet most like this one, what comes next in a series, and words of known cabinets that share words with this one. It weighs all of them by how good
//   each was, and goes on learning in every link.
// THE SAME EVERYWHERE. Reading repeats every step of writing, so one number that is off by one would make another design. Everything is whole numbers below 2^53, divisions are rounded down,
//   and no Math function is used but floor, imul, abs and min: exp, log, pow and sqrt are not the same in all browsers. tests/short_links.js runs with all of those broken.
// FROZEN FROM THE RELEASE OF EPOCH 1 ON: this file and linkwords.js. For new rules: a later epoch, and here only behind M.epoch >= n. Longer tables need nothing here (see linkmodel.js).
(function (root) {
'use strict';
const inNode = typeof module !== 'undefined' && module.exports, S = inNode ? require('./sharecode.js') : root.ShareCode, Things = inNode ? require('./things.js') : root.Things, Model = () => inNode ? require('./linkmodel.js') : root.LinkModel;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), J = JSON.stringify, bad = () => { throw new Error('damaged'); }, late = () => { throw new Error('newer'); }, noRoom = () => { throw new Error('no room'); };

// ---- numbers. ONE stands for 1 in all that is added up; weights have WHOLE for 1, chances CERTAIN
const ONE = 4096, WHOLE = 1048576, CERTAIN = 4194304, div = (a, b) => Math.floor(a / b), LOGS = new Float64Array(8192), SQUASH = new Float64Array(3074), ROOT = new Float64Array(61);
// the natural logarithm of a whole number from 1 on, by squaring: one more binary place each time
for (let n = 1; n < 8192; n++) { let e = 0, m = n * 33554432; while (m >= 67108864) { m = div(m, 2); e++; } for (let k = 0; k < 16; k++) { m = div(m * m, 33554432); e *= 2; if (m >= 67108864) { m = div(m, 2); e++; } } LOGS[n] = div(e * 45426, WHOLE); }
const ln = n => { let e = 0; while (n >= 8192) { n = div(n, 2); e += 2839; } return LOGS[n] + e; };
// back from the logarithm of the odds (x) to the chance
for (let i = 0, p = 1; i < 3074; i++) { for (let k = CERTAIN / 2; k >= 1; k /= 2) while (p + k < CERTAIN && ln(p + k) - ln(CERTAIN - p - k) <= (i - 1536) * 32) p += k; SQUASH[i] = p; }
const chance = x => { x = (x > 49151 ? 49151 : x < -49151 ? -49151 : x) + 49152; const i = div(x, 32); return SQUASH[i] + div((SQUASH[i + 1] - SQUASH[i]) * (x - i * 32), 32); };
for (let n = 1; n < 61; n++) { let r = 0; for (let k = 32768; k >= 1; k /= 2) while ((r + k) * (r + k) * n <= 4294967296) r += k; ROOT[n] = r; }      // 65536 / the square root of n

// ---- letters. 0 is the end of a text, 1 any sign that is not here
const ABC = 'abcdefghijklmnopqrstuvwxyz0123456789 .\'-/&+()"%,:#!?=*_°@;<>[]ø×$€£~|{}^`\\äöüéèáíóúñçąęłśżźćåêâîôßàëïùûœæãõčřžšýůěťďňńőűğışțăµ²³½¼ωабвгдежзийклмнопрстуфхцчшщъыьэюяіїєґ';
const LARGE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZØÄÖÜÉÈÁÍÓÚÑÇĄĘŁŚŻŹĆÅÊÂÎÔÀËÏÙÛŒÆÃÕČŘŽŠÝŮĚŤĎŇŃŐŰĞŞȚĂΩАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯІЇЄҐ', SMALL = 'abcdefghijklmnopqrstuvwxyzøäöüéèáíóúñçąęłśżźćåêâîôàëïùûœæãõčřžšýůěťďňńőűğşțăωабвгдежзийклмнопрстуфхцчшщъыьэюяіїєґ';
const PLACE = new Map([...ABC].map((l, i) => [l, i + 2])), CAPS = new Map([...LARGE].map((l, i) => [l, PLACE.get(SMALL[i])])), COUNT = ABC.length + 2, GAP = new Uint8Array(COUNT), DIGIT = new Uint8Array(COUNT), TWO = new Uint8Array(COUNT), BIG = [];
for (const l of ' /-,+&().') GAP[PLACE.get(l)] = 1; for (const l of '0123456789') DIGIT[PLACE.get(l)] = 1; [...SMALL].forEach((l, i) => { TWO[PLACE.get(l)] = 1; BIG[PLACE.get(l)] = LARGE[i]; });
// a text -> the numbers of its letters (small), and which are large
function letters(t) { const s = [], up = [], cs = [...t]; for (const c of cs) { const k = CAPS.get(c); s.push(k || PLACE.get(c) || 1); up.push(k ? 1 : 0); } return { s, up, cs }; }
const mix = (a, b) => { let h = Math.imul(a ^ (b + 0x9e3779b9), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return h ^ (h >>> 16); };
// the words of a text, each as [its number, its letters]
function wordsIn(s) { const l = []; let h = 17, from = 0; for (let i = 0; i <= s.length; i++) if (i === s.length || GAP[s[i]]) { if (i > from) l.push([h, s.slice(from, i)]); h = 17; from = i + 1; } else h = mix(h, s[i]); return l; }

// ---- what one looks at to guess the next letter: NC views of what stands before it
const NC = 9;
class Before {
  constructor() { this.at = new Int32Array(NC); }
  start(kind, below, name, topic, caps) { this.a = this.b = this.c = this.d = this.e = -1; this.word = 17; this.last = 3; this.shape = 5; this.n = 0; this.inWord = 0; this.nth = 0; this.kind = kind; this.below = below; this.name = name; this.topic = topic; this.caps = caps; this.was = 0; }
  letter() {
    const o = this.at; let x = mix(101, this.a); o[0] = mix(x, 1); x = mix(x, this.b); o[1] = mix(x, 2); x = mix(x, this.c); o[2] = mix(x, 3); x = mix(mix(x, this.d), this.e); o[3] = mix(x, 5);
    o[4] = mix(106, this.word); o[5] = mix(mix(109, this.word), this.topic); o[6] = mix(mix(mix(108, this.word), this.below), this.word === 17 ? this.last : 0); o[7] = mix(mix(110, this.word), this.name); o[8] = mix(mix(111, this.shape), this.kind);
  }
  // large or small: s is the letter, was: how the last one was (0: none yet)
  size(s) {
    const o = this.at, p = this.inWord < 2 ? this.inWord : 2, w = mix(this.word, s), f = this.n ? 1 : 0, x = this.a < 0 ? 0 : DIGIT[this.a] ? 1 : GAP[this.a] ? 2 : 3;
    o[0] = mix(mix(mix(202, f), p), this.was); o[1] = mix(mix(mix(207, x), p), this.was); o[2] = mix(mix(mix(204, s), this.was), p); o[3] = mix(mix(mix(208, s), this.a), this.was); o[4] = mix(201, w); o[5] = mix(mix(209, w), this.topic);
    o[6] = mix(mix(mix(mix(206, this.caps), f), p), this.was); o[7] = mix(mix(mix(203, s), this.a), this.b); o[8] = mix(mix(mix(mix(205, this.kind), this.nth < 2 ? this.nth : 2), p), this.was);
  }
  go(s, up) {
    if (TWO[s]) this.was = up ? 2 : 1; this.e = this.d; this.d = this.c; this.c = this.b; this.b = this.a; this.a = s; this.n++;
    if (GAP[s]) { if (this.word !== 17) { this.last = this.word; this.nth++; } this.word = 17; this.inWord = 0; this.shape = mix(this.shape, s + 10); } else { this.word = mix(this.word, s); this.inWord++; this.shape = mix(this.shape, DIGIT[s] ? 1 : 2); }
  }
}
// how a label is written: its first letter and whether all are large
const capsOf = x => { let first = 0, up = 0, n = 0; x.s.forEach((s, i) => { if (TWO[s]) { if (!n) first = 1 + x.up[i]; n++; up += x.up[i]; } }); return n ? first + (n > 1 && up === n ? 2 : 0) : 0; };
const outer = (x, last) => { const w = wordsIn(x.s); return w.length ? w[last ? w.length - 1 : 0][0] : 7; };

// ---- what is known before the first link: linkwords.js, read once, when the first link needs it. Counts are in fifths
let known = null;
const KIND = { label: 0, name: 1, who: 2 }, BOX = 18;
function knowledge() {
  if (known) return known;
  const Data = inNode ? require('./linkwords.js') : root.LinkWords, rows = []; let topic = -1;
  const W = Model().EPOCHS[0].words; for (const k in W) { topic++; W[k].split(',').forEach((w, i) => rows.push({ topic, name: letters(''), labels: [letters(w)], by: i < 30 ? 15 : i < 80 ? 10 : 5 })); }
  const lone = rows.length; for (const l of Data.labels.split('\n')) { if (!l) continue; if (l[0] === '#') { topic++; continue; } const i = l.indexOf(':'); rows.push({ topic, name: letters(l.slice(0, i)), labels: l.slice(i + 1).split(';').map(letters), by: 5 }); }
  const use = Data.skip ? rows.filter((r, i) => i < lone || !Data.skip(i - lone)) : rows;         // (skip: only for learning the weights)
  // the letters by how often they come: a few steps for each
  const often = new Float64Array(COUNT).fill(1); for (const r of use) for (const t of [r.name, ...r.labels]) { for (const s of t.s) often[s] += 5; often[0] += 5; }
  let q = Array.from(often, (n, s) => ({ n, s, id: s })), id = COUNT; while (q.length > 1) { q.sort((a, b) => b.n - a.n || b.id - a.id); const a = q.pop(), b = q.pop(); q.push({ n: a.n + b.n, a, b, id: id++ }); }
  const code = new Int32Array(COUNT + 2), leaf = new Map(); (function down(x, c, n) { if (x.s !== undefined) { code[x.s] = c << (31 - n); leaf.set((1 << n) + c, x.s); return; } down(x.a, c * 2, n + 1); down(x.b, c * 2 + 1, n + 1); })(q[0], 0, 0);
  code[COUNT + 1] = 1 << 30;               // (large; small is 0)
  // how often every letter came in every view of it: first in a table of ROOM places, a letter goes to the first free one; then sorted by view into boxes
  const ROOM = 1 << 21, V = new Int32Array(ROOM), L = new Uint8Array(ROOM), N = new Uint32Array(ROOM), B = new Before(), at = B.at; let size = 0;
  const add = (l, by) => { for (let k = 0; k < NC; k++) { const x = at[k]; let i = Math.imul(x ^ Math.imul(l, 0x9e3779b1), 0x85ebca6b) >>> 11; while (N[i] && (V[i] !== x || L[i] !== l)) i = (i + 1) & (ROOM - 1); if (!N[i]) { V[i] = x; L[i] = l; size++; } N[i] += by; } };
  const learn = (t, by) => { for (let i = 0; i <= t.s.length; i++) { const s = i < t.s.length ? t.s[i] : 0; B.letter(); add(s, by); if (TWO[s]) { B.size(s); add(COUNT + t.up[i], by); } B.go(s, t.up[i]); } };
  const both = [', ', ' + ', ', ', '/', ', ', ' & ', ' ('].map(letters), close = letters(')');
  for (const r of use) {
    const name = outer(r.name, false); let below = 1, caps = 0; if (r.name.s.length) { B.start(1, 1, 1, r.topic, 0); learn(r.name, r.by); }
    r.labels.forEach((t, i) => {
      B.start(0, below, name, r.topic, caps); learn(t, r.by); below = outer(t, true); caps = capsOf(t);
      const u = r.labels[i + 1]; if (r.by === 5 && u && t.s.length + u.s.length < 26) { const z = (i + t.s.length) % 7, y = [t, both[z], u, ...(z === 6 ? [close] : [])]; B.start(0, 1, name, r.topic, 0); learn({ s: y.flatMap(x => x.s), up: y.flatMap(x => x.up) }, 2); }       // two of them in one drawer
    });
  }
  const first = new Int32Array((1 << BOX) + 1), v = new Int32Array(size), l = new Uint8Array(size), n = new Uint32Array(size); for (let i = 0; i < ROOM; i++) if (N[i]) first[(V[i] >>> (32 - BOX)) + 1]++; for (let i = 0; i < 1 << BOX; i++) first[i + 1] += first[i];
  const next = first.slice(); for (let i = 0; i < ROOM; i++) if (N[i]) { const j = next[V[i] >>> (32 - BOX)]++; v[j] = V[i]; l[j] = L[i]; n[j] = N[i]; }
  // words: in which topics, and in which rows
  const words = new Map(), spell = [], topics = [], where = [], inRow = [];
  use.forEach(r => { const all = [r.name, ...r.labels].flatMap(t => wordsIn(t.s)), set = new Set(); for (const [h, s] of all) { let w = words.get(h); if (w === undefined) { words.set(h, w = spell.length); spell.push([...s, 0]); topics.push(new Map()); where.push([]); } topics[w].set(r.topic, (topics[w].get(r.topic) || 0) + 1); if (r.by === 5 && r.labels.length > 1 && s.length > 1) set.add(w); } if (set.size) { for (const w of set) where[w].push(inRow.length); inRow.push(Int32Array.from(set)); } });
  const W0 = Data.weights, w = Float64Array.from({ length: NI * 16 }, (_, i) => (W0.w ? W0.w[i] : i < 32 * NC ? 123 : 205) * 1024), take = (l, k) => Float64Array.from({ length: k * NI }, (_, i) => l ? l[i] * 1024 : 0);
  return (known = { code, leaf, first, v, l, n, words, spell, topics, where, inRow, many: topic + 1, w, a: take(W0.a, SETS_A), b: take(W0.b, SETS_B) });
}

// ---- the weights of the guesses: NI of them for every step. Three sets are added: by how much each guess has seen; by the longest view that is known; by how well the labels that are followed were right
const NF = 4, NI = 2 * NC + NF + 1 + 5 + 1, SETS_A = 24, SETS_B = 40;
const level = n => n <= 0 ? 0 : n < 8 ? 1 : n < 13 ? 2 : n < 23 ? 3 : n < 45 ? 4 : n < 100 ? 5 : n < 300 ? 6 : 7;      // (fifths)
const MOST_LETTERS = 16000;

// a text that this one may repeat: goes along with it, and after a difference on from the next word
class Follow {
  constructor(t) { this.t = t; this.i = 0; this.run = 0; this.miss = 0; }
  get next() { return this.t ? this.i < this.t.s.length ? this.t.s[this.i] : this.i === this.t.s.length ? 0 : -1 : -1; }
  go(s) {
    if (!this.t) return; const p = this.next; if (p === s) { this.run++; this.i++; return; } this.run = 0; this.miss = 1;
    if (GAP[s]) { let j = this.i > 0 ? this.i - 1 : 0; const l = this.t.s; while (j < l.length && !GAP[l[j]]) j++; this.i = j + 1; } else if (p > 0 && !GAP[p]) this.i++;
  }
}
// what comes after two labels: the numbers that changed go on in the same steps, else the last number goes up by one
const NUM = /\d{1,9}/g, padded = (v, x) => String(v).padStart(x[0] === '0' ? x.length : 0, '0');
function series(a, b) { const nb = b && b.match(NUM); if (!nb) return null; const na = a && a.replace(NUM, '#') === b.replace(NUM, '#') ? a.match(NUM) : null; let k = 0; return b.replace(NUM, x => { const i = k++, v = +x + (na ? +x - +na[i] : i === nb.length - 1 ? 1 : 0); return v < 0 ? x : padded(v, x); }); }
// after 1-10: 11-20
function range(b) { const m = b && /^(.*?)(\d{1,9})( ?- ?)(\d{1,9})(\D.*)?$/.exec(b); if (!m || +m[4] <= +m[2]) return null; const x = +m[2], y = +m[4]; return m[1] + padded(y + 1, m[2]) + m[3] + padded(2 * y - x + 1, m[4]) + (m[5] || ''); }

// ---- everything this link has said so far, and the steps
class Said {
  constructor(c) {
    const K = this.K = knowledge(), room = (n, T) => Array.from({ length: n }, () => new T(COUNT + 2)); this.c = c; this.views = new Map(); this.answers = new Map(); this.topics = new Float64Array(K.many); this.seen = []; this.B = new Before(); this.far = 0x430; this.total = 0;
    this.w = K.w.slice(); this.a = K.a.slice(); this.b = K.b.slice(); this.x = new Float64Array(NI); this.k = new Uint8Array(NI); this.ss = room(2 * NC, Uint8Array); this.sn = room(2 * NC, Float64Array); this.sl = new Int32Array(2 * NC); this.n0 = new Float64Array(2 * NC); this.n1 = new Float64Array(2 * NC); this.lists = [];
    this.votes = new Float64Array(K.spell.length); this.near = [];
    this.said = []; this.after = new Map(); this.items = new Map(); this.made = new Map(); this.kinds = KIND_NAMES.map(() => 0); this.drawers = []; this.shapes = []; this.tall = 0; this.worded = true; this.start = null;      // (bins)
  }
  // yes or no. key: what is asked; how often the answer was yes is remembered. p of 256: how likely it is at first, m: how sure that is
  flag(key, v, p = 128, m = 2) {
    let f = this.answers.get(key); if (!f) this.answers.set(key, f = [p * m, (256 - p) * m]); const q = div(65536 * f[0], f[0] + f[1]), r = this.c.bit(v, q < 160 ? 160 : q > 65376 ? 65376 : q), o = r ? 1 : 0;
    f[1 - o] += 256; if (f[o] > 512) f[o] = 512 + div((f[o] - 512) * 4, 5); return !!r;
  }
  // one of a list. The weights are for the start; what was taken gets more
  among(key, weights, i, m = 4) {
    let f = this.answers.get(key); if (!f) { let n = 0; for (const x of weights) n += x; this.answers.set(key, f = weights.map(x => div(x * m * 4096, n) + 1)); }
    const r = this.c.pick(f, i); f[r] += 4096; return r;
  }
  // one letter s (size: false), or whether it is large (size: true, s: COUNT or COUNT + 1). F: texts that are followed, next: their letter here or -1
  choose(s, size, F, next) {
    const K = this.K, { code } = K, at = this.B.at, writes = this.c.writes, { ss, sn, sl, n0, n1, x, k: lev, w, a, b, lists } = this; let high = 0, run = 0, near = size ? [] : this.near;
    for (let k = 0; k < NC; k++) {
      const v = at[k], box = v >>> (32 - BOX); let m = 0; for (let e = K.first[box]; e < K.first[box + 1]; e++) if (K.v[e] === v) { ss[k][m] = K.l[e]; sn[k][m++] = K.n[e]; } sl[k] = m; if (m && k < 4) high = k + 1;
      let l = this.views.get(v); if (!l) this.views.set(v, l = []); lists[k] = l; const y = ss[NC + k], z = sn[NC + k]; m = 0; for (let e = 0; e < l.length; e += 2) { y[m] = l[e]; z[m++] = l[e + 1]; } sl[NC + k] = m;
    }
    for (let f = 0; f < NF; f++) if (next[f] >= 0 && F[f].run > run) run = F[f].run; if (run > 3) run = 3;
    const A = (size ? 20 : high * 2 + (sl[4] ? 1 : 0) + (this.B.kind ? 10 : 0)) * NI, C = (size ? 32 + run : run * 4 + (this.B.n > 3 ? 3 : this.B.n) + (this.B.kind ? 16 : 0)) * NI, N = 2 * NC + NF;
    for (let depth = 0, got = 1; ;) {
      const by = 30 - depth, bitOf = t => (code[t] >> by) & 1;
      for (let k = 0; k < 2 * NC; k++) { let p = 0, q = 0; const y = ss[k], z = sn[k], m = sl[k]; for (let e = 0; e < m; e++) if ((code[y[e]] >> by) & 1) q += z[e]; else p += z[e]; n0[k] = p; n1[k] = q; }
      for (let k = 0; k < NC; k++) { const p = n0[k], q = n1[k], u = n0[NC + k], v = n1[NC + k]; x[k] = p + q ? ln(q + 1) - ln(p + 1) : 0; lev[k] = level(p + q); x[NC + k] = u + v ? ln(10 * v + 1) - ln(10 * u + 1) : 0; lev[NC + k] = level(5 * (u + v)); }
      for (let f = 0; f < NF; f++) { const i = 2 * NC + f, t = next[f]; if (t < 0) x[i] = lev[i] = 0; else { x[i] = bitOf(t) ? 2 * ONE : -2 * ONE; lev[i] = 1 + (F[f].run > 5 ? 5 : F[f].run) * 2 + F[f].miss; } }
      x[N] = lev[N] = 0; if (near.length) { let p = 0, q = 0; for (const e of near) if (bitOf(e.t[e.i])) q += e.n; else p += e.n; const n = p + q; x[N] = ln(q + 52429) - ln(p + 52429); lev[N] = n < 52429 ? 1 : n < 157286 ? 2 : n < 419430 ? 3 : n < WHOLE ? 4 : n < 2 * WHOLE ? 5 : 6; }
      for (let j = 0; j < 5; j++) { let p = WHOLE / 2; const y = CH[j], l = CL[j] * 5; for (let i = 0; i < y.length; i++) { const k = y[i], u = n0[k] + l * n0[NC + k], v = n1[k] + l * n1[NC + k]; p = div(v * WHOLE + 20 * p, u + v + 20); } x[N + 1 + j] = ln(p + 105) - ln(WHOLE + 105 - p); }
      x[NI - 1] = 1229; let dot = 0; for (let i = 0; i < NI; i++) if (x[i]) dot += x[i] * (w[i * 16 + lev[i]] + a[A + i] + b[C + i]);
      const p = chance(div(dot, WHOLE)), q = div(p, 64), bit = this.c.bit(writes ? bitOf(s) : 0, q < 14 ? 14 : q > 65522 ? 65522 : q) ? 1 : 0, d = bit * CERTAIN - p;
      for (let i = 0; i < NI; i++) if (x[i]) { const y = d * x[i], h = div(y + CERTAIN, 2 * CERTAIN); w[i * 16 + lev[i]] += div(y + CERTAIN / 2, CERTAIN); a[A + i] += h; b[C + i] += h; }
      const fits = t => bitOf(t) === bit; got = got * 2 + bit; const done = size ? COUNT + bit : K.leaf.get(got);
      if (near.length) near = near.filter(e => fits(e.t[e.i]));
      if (done !== undefined) { for (const l of lists) { let i = 0; while (i < l.length && l[i] !== done) i += 2; if (i < l.length) l[i + 1]++; else l.push(done, 1); } if (!size) this.near = near; return done; }
      for (let k = 0; k < 2 * NC; k++) { let m = 0; const y = ss[k], z = sn[k]; for (let i = 0, l = sl[k]; i < l; i++) if (((code[y[i]] >> by) & 1) === bit) { y[m] = y[i]; z[m++] = z[i]; } sl[k] = m; }
      for (let f = 0; f < NF; f++) if (next[f] >= 0 && !fits(next[f])) next[f] = -1; depth++;
    }
  }
  // the words of typical cabinets that share words with what was said last
  neighbors() {
    const K = this.K, { votes } = this, got = []; let f = 3 * WHOLE;
    for (let i = this.seen.length - 1; i >= 0; i--) { const q = this.seen[i], l = K.where[q]; if (l.length <= 60) { const v = div(f * ROOT[l.length], 65536); for (const r of l) { const row = K.inRow[r], y = div(v, row.length) + 1; for (const t of row) if (t !== q) { if (!votes[t]) got.push(t); votes[t] += y; } } } f = div(f * 17, 20); }
    return got.map(t => { const e = { t: K.spell[t], i: 0, n: votes[t] }; votes[t] = 0; return e; });
  }
  // a text. kind: label, name, who. o: below, the label or name before it; name, the cabinet's; follow, texts that it may repeat
  text(v, kind, o = {}) {
    const c = this.c, K = this.K, B = this.B, x = c.writes ? letters(v) : null, F = Array.from({ length: NF }, (_, i) => new Follow(o.follow && o.follow[i] ? letters(o.follow[i]) : null)); let topic = 9999, most = 0, out = '';
    for (let i = 0; i < K.many; i++) if (this.topics[i] > most) { most = this.topics[i]; topic = i; }
    const below = o.below === undefined ? null : letters(o.below); B.start(KIND[kind], below ? outer(below, true) : 1, o.name === undefined ? 1 : outer(letters(o.name), false), topic, below ? capsOf(below) : 0);
    const all = this.neighbors(), s = [], up = []; this.near = all;
    for (let i = 0; ; i++) {
      if (++this.total > MOST_LETTERS || i > 2000) { if (c.writes) noRoom(); bad(); }
      const next = F.map(f => f.next), was = next.slice(); B.letter(); const l = this.choose(x && i < x.s.length ? x.s[i] : 0, false, F, next); if (!l) break; let large = 0;
      if (l === 1) out += String.fromCodePoint(this.other(x ? x.cs[i].codePointAt(0) : 0));
      else { if (TWO[l]) { B.size(l); large = this.choose(x ? COUNT + x.up[i] : 0, true, F, F.map((f, j) => was[j] === l ? COUNT + f.t.up[f.i] : -1)) - COUNT; } out += large ? BIG[l] : ABC1[l]; }
      for (const f of F) f.go(l); B.go(l, large); s.push(l); up.push(large); if (GAP[l]) { for (const e of all) e.i = 0; this.near = all; } else for (const e of this.near) e.i++;
    }
    this.heard(s); return out;
  }
  // words that were said, here or on what comes next: their neighbors are likely now
  heard(s) {
    const K = this.K; for (const [h] of wordsIn(s)) { const w = K.words.get(h); if (w === undefined) continue; for (const [t, n] of K.topics[w]) this.topics[t] += div(65536 * n, (n + 2) * K.topics[w].size); if (K.where[w].length) { this.seen.push(w); if (this.seen.length > 10) this.seen.shift(); } }
  }
  hear(t) { this.heard(letters(t).s); }
  // what a ready set is called
  callOf(kind, start) { const i = ready(kind).indexOf(start); return NAMES[kind] && NAMES[kind][i] || ''; }
  // a sign that is not in ABC: often close to the last one
  other(p) { const c = this.c, near = this.flag('near', Math.abs(p - this.far) < 64, 205), v = near ? this.far - 64 + c.flat(128, p - this.far + 64) : c.flag(p < 65536, 250) ? c.flat(65536, p) : c.flat(0x110000, p); if (v < 0 || v > 0x10ffff) bad(); return (this.far = v); }
}
const ABC1 = ['', '', ...ABC], CH = [[0, 1, 2, 3], [0, 1, 4, 5], [0, 1, 4, 7], [0, 1, 2, 3], [0, 1, 4]], CL = [0, 0, 0, 3, 3];

// ---- the tree. node() is one part of it: like one of those that may be meant here (likely: [[value, weight, its text]]), or new; then make() goes on with its own parts, each a node again
const same = (a, b) => J(a) === J(b), copy = x => x !== null && typeof x === 'object' ? JSON.parse(J(x)) : x;
function node(T, kind, v, likely, make, p = 154) {
  const by = new Map(); let all = 0; for (const [x, n, t = J(x)] of likely) if (n > 0 && x !== undefined) { const e = by.get(t); if (e) e.n += n; else by.set(t, { x, n, t }); all += n; }
  if (by.size) {
    const l = [...by.values()].sort((a, b) => b.n - a.n).slice(0, 16), t = T.c.writes ? J(v) : '', i = T.c.writes ? l.findIndex(e => e.t === t) : 0, high = l[0].n * 10 > all * 9;
    if (T.flag(kind + (high ? 2 : l[0].n * 2 > all ? 1 : 0), i >= 0, high ? p : div(p * 4, 5))) return copy(l[T.c.pick(l.map(e => div(4096 * e.n, all) + 1), i)].x);
  }
  return make();
}
const HEAD = ['use', 'load', 'bed', 'join', 'defaults', 'who'], COLUMNS = ['drawer_slides_each', 'drawer_bottoms', 'handle_style_each'], LIKE = ['num_drawers', 'bin_units', 'drawer_bin_units', 'drawer_slides', 'drawer_bottom', ...COLUMNS, 'divider_layouts'], some = (o, l) => l.map(k => own(o, k) ? o[k] : null);
const flat = x => { const l = {}; for (const k of ['body', 'text', 'use']) for (const g in x[k]) l[`${k}.${g}`] = x[k][g]; for (const g in x.piece) for (const k in x.piece[g]) l[`piece.${g}.${k}`] = x.piece[g][k]; return l; }, sorted = o => Object.keys(o).sort().map(k => [k, o[k]]);
// (an earlier cabinet may have anything where a list belongs)
const at = (l, i) => Array.isArray(l) ? l[i] : undefined, list = l => Array.isArray(l) ? l : [];
// the parts of a cabinet that others can be like, as they are compared
const PARTS = { head: d => some(d, HEAD), size: d => some(d.params, ['grid_width', 'grid_depth']), drawers: d => some(d.params, LIKE), colors: d => sorted(flat(d.paint)), settings: (d, tidy) => others(d.params, tidy).map(k => [k, d.params[k]]), bins: d => some(d.params, BINS) };

// the settings that settings() has to say: all but those of the drawers and of the bins
const BINS = ['only_bins', 'own_drawer_width', 'own_drawer_depth', 'bin_label_style', 'own_drawer_things', 'drawer_things'], sound = (p, k) => own(p, k) && S.fits(S.SETTINGS.find(x => x[0] === k)[1], p[k]);
const others = (p, tidy) => Object.keys(p).filter(k => !(tidy && Model().parts.DRAWERS.includes(k)) && !(BINS.includes(k) && sound(p, k))).sort();
// are the drawers' settings as the page writes them? Those with bins as part of the bottom too
const inBottom = p => p.drawer_bottom === 'things' || list(p.drawer_bottoms).includes('things'), neat = (p, D) => Model().parts.neat(!inBottom(p) ? p : { ...p, ...(p.drawer_bottom === 'things' ? { drawer_bottom: 'flat' } : {}), ...(own(p, 'drawer_bottoms') ? { drawer_bottoms: list(p.drawer_bottoms).map(x => x === 'things' ? 'flat' : x) } : {}) }, D);

// those that were right count more from now on
function vote(l, right, by) { let all = 0; for (const b of l) all += b.n = right(b) ? b.n * by : b.n + 1; for (const b of l) b.n = div(b.n * WHOLE, all) + div(WHOLE, 32 * l.length); }
// a cabinet; d: it (writing) or undefined. T.past: the ones before it, each with n: how right it has been so far about this one
function cabinet(T, M, d) {
  const c = T.c, P = Model().parts, past = T.past, o = { v: 1, auto: {}, params: {}, paint: { body: {}, text: {}, use: {}, piece: {} } }, p = d ? d.params : {}, mine = {}; let missed = 0;
  past.forEach((b, i) => { b.n = div(WHOLE, past.length - i + 1); });
  // one of PARTS: from an earlier cabinet, or made new. Then the ones that were right count more
  const part = (kind, tidy, make) => {
    const of = PARTS[kind], v = d && of(d, tidy), l = past.filter(b => b.parts[kind]).map(b => [b.parts[kind][0], b.n, b.parts[kind][1]]); let was = true;
    const r = node(T, kind + (missed > 1 ? 2 : missed), v, l, () => { was = false; return null; }, 179), got = was ? r : make(), t = J(was ? r : got); mine[kind] = [was ? r : got, t]; if (!was && l.length) missed++;
    vote(past, b => b.parts[kind] && b.parts[kind][1] === t, 8); return was ? r : null;
  };
  const of = f => past.map(b => [f(b.d), b.n]).filter(x => x[0] !== undefined && x[0] !== null), put = (keys, l) => keys.forEach((k, i) => { if (l[i] !== null) o.params[k] = l[i]; });
  // ---- name
  const before = past.length ? past[past.length - 1].d.name : undefined, ago = past.length > 1 ? past[past.length - 2].d.name : undefined;
  o.name = T.text(d && d.name, 'name', { below: before, follow: [before, null, before && series(ago, before), range(before)] });
  // ---- use, weight, printer
  const head = part('head', 0, () => {
    const q = (k, f) => { o[k] = node(T, k, d && d[k], of(x => x[k]), f); };
    q('use', () => c.one(M.uses, d && d.use, S.USES)); q('load', () => c.one(M.loads, d && d.load, S.LOADS)); o.bed = node(T, 'bed', d && (d.bed || ''), of(x => x.bed || ''), () => P.printer(c, M, d && (d.bed || ''))) || null; q('join', () => c.flag(d && d.join, 20));
    q('defaults', () => { const i = c.pick([246, 5, 3, 1, 1], !d ? 0 : d.defaults >= M.defaults ? 0 : Math.min(4, M.defaults - d.defaults)); return i === 0 ? M.defaults + c.num(d && d.defaults - M.defaults) : i < 4 ? M.defaults - i : c.num(d && d.defaults); }); q('who', () => T.text(d && d.who, 'who', { follow: [past.length ? past[past.length - 1].d.who : null] })); return PARTS.head(o);
  }); if (head) HEAD.forEach((k, i) => { o[k] = head[i]; });
  const D = (S.DEFAULTS[o.defaults] || late()).settings, get = k => own(o.params, k) ? o.params[k] : D[k], set = (k, v) => { if (!same(v, D[k])) o.params[k] = v; }, val = k => own(p, k) ? p[k] : D[k], theirs = k => x => own(x.params, k) ? x.params[k] : (S.DEFAULTS[x.defaults] || { settings: {} }).settings[k];
  // ---- bins? Without a cabinet? Then most often everything else is as it is at first
  const on = T.flag('bins', d && (BINS.some(k => sound(p, k)) || inBottom(p)), 56), only = on ? T.among('only', [180, 70, 1], !sound(p, 'only_bins') ? 0 : p.only_bins ? 1 : 2) : 0; if (only) o.params.only_bins = only === 1;
  const usual = o.bed === 'a1mini' ? { grid_width: 3, grid_depth: 3 } : {}, bare = only === 1 && T.flag('bare', d && same(sorted(usual), others(p, false).map(k => [k, p[k]])), 236); if (bare) Object.assign(o.params, usual);
  // ---- size and drawers
  const tidy = bare || T.flag('tidy', d && neat(p, D), 253, 4); let H = [6];
  if (bare) H = [6, 6, 6];
  else if (tidy) {
    const bed = P.WIDTHS[o.bed === 'a1mini' ? 'small' : P.LARGE.includes(o.bed) ? 'large' : 'middle'];
    const size = part('size', 0, () => { const w = c.pick(bed, val('grid_width') - 1) + 1; set('grid_width', w); set('grid_depth', c.pick(bed.map((x, i) => x + (i + 1 === w ? 50 : i === w || i + 2 === w ? 20 : 2)), val('grid_depth') - 1) + 1); return PARTS.size(o); }); if (size) put(['grid_width', 'grid_depth'], size);
    const all = part('drawers', 0, () => { drawers(T, o, p, d, { get, set, val, of, theirs, past, on }); return PARTS.drawers(o); }); if (all) put(LIKE, all);
    H = Array.from({ length: get('num_drawers') }, (_, i) => (get('drawer_bin_units') || [])[i] || get('bin_units'));
  }
  // ---- colors
  const paint = part('colors', 0, () => { colors(T, M, o, d ? flat(d.paint) : {}, H.length, of); return PARTS.colors(o); }); if (paint) paintIn(o, paint);
  // ---- the other settings, and what the page had chosen by itself
  const more = bare ? [] : part('settings', tidy, () => { settings(T, M, o, p, d, { get, D, H, tidy, past }); return PARTS.settings(o, tidy); }); if (more) for (const [k, v] of more) o.params[k] = v;
  const g = P.guess(o, get, H), a = d ? d.auto || {} : {}, A = S.AUTO.slice(0, S.DEFAULTS[o.defaults].auto);
  if (T.flag('auto', d && A.every(k => !own(g, k) || same(a[k], g[k])), 248, 3)) { for (const k of A) if (own(g, k)) o.auto[k] = g[k]; }
  else for (const k of A) { const how = S.SETTINGS.find(x => x[0] === k)[1], i = T.among('auto' + k, [200, 40, 2], a[k] === undefined ? 2 : a[k] === g[k] ? 0 : 1); if (c.writes && i === 1 && !S.fits(how, a[k])) noRoom(); if (i < 2) o.auto[k] = i ? P.value(c, M, how, a[k], g[k], T.old) : g[k]; }
  // ---- labels
  if (tidy && !bare) labels(T, o, p, d, { get, D, past });
  // ---- bins
  if (on) { const l = part('bins', 0, () => { bins(T, o, p, d, { get, H, tidy }); return PARTS.bins(o); }); if (l) put(BINS, l); }
  past.push({ d: o, parts: mine, n: 0 }); return o;
}
// what is on the drawers. The label below, the one in the same drawer of the cabinet that has been most alike, and what a series would say are followed
function labels(T, o, p, d, { get, past }) {
  const c = T.c, N = get('num_drawers'), said = own(p, 'label_texts'), m = T.among('labels', [past.length ? 4 : N === 3 ? 60 : 20, 220, 3], !said ? 0 : p.label_texts.length === N ? 1 : 2, 3); if (!m) return;
  const n = m === 1 ? N : Model().parts.count(c, p.label_texts), mine = said ? p.label_texts : [], l = o.params.label_texts = [], other = past.filter(b => Array.isArray(b.d.params.label_texts)).map(b => ({ l: b.d.params.label_texts.map(x => typeof x === 'string' ? x : ''), n: b.n }));
  for (let i = 0; i < n; i++) {
    let best = null, all = []; for (const b of other) if (i < b.l.length) { all.push([b.l[i], b.n]); if (!best || b.n >= best.n) best = b; }
    const last = l[i - 1], was = i && best && best.l[i - 1] === last ? 1 : i ? 0 : 2;
    const t = node(T, 'label' + was, d && mine[i], all, () => null, was === 1 ? 128 : 51);
    l.push(t === null ? T.text(mine[i], 'label', { below: last, name: o.name, follow: [last, best && best.l[i], series(l[i - 2], last), range(last)] }) : t);
    vote(other, b => b.l[i] === l[i], 4);
  }
}
function drawers(T, o, p, d, { get, set, val, of, theirs, past, on }) {
  const c = T.c, P = Model().parts, BOTTOMS = on ? [...P.BOTTOMS, 'things'] : P.BOTTOMS, EACH = on ? P.EACH.map(([k, names, odds]) => k === 'drawer_bottoms' ? [k, [...names, 'things'], odds.map((l, t) => [...l, t ? 1 : 60])] : [k, names, odds]) : P.EACH, leaf = (k, v, f, w) => node(T, k, v, of(theirs(k)), f, w);
  const N = leaf('num_drawers', d && val('num_drawers'), () => { const n = c.pick([...P.COUNTS, 1], Math.min(12, val('num_drawers') - 1)); return n < 12 ? n + 1 : 13 + c.flat(16, val('num_drawers') - 13); }); set('num_drawers', N);
  const mixed = T.flag('mixed' + (N > 1), own(p, 'drawer_bin_units'), N > 1 ? 120 : 8);
  set('bin_units', leaf('bin_units', d && val('bin_units'), () => c.flag(val('bin_units') === 6, mixed ? 240 : 110) ? 6 : c.pick(P.HEIGHTS, val('bin_units') - 4) + 4));
  set('drawer_slides', T.flag('simple', val('drawer_slides') === 'simple', 23) ? 'simple' : 'sliders');
  set('drawer_bottom', leaf('drawer_bottom', d && val('drawer_bottom'), () => c.flag(val('drawer_bottom') === 'gridfinity', 236) ? 'gridfinity' : BOTTOMS[c.pick([1, 10, 6, 2, 3, 4, 14, ...(on ? [20] : [])], BOTTOMS.indexOf(val('drawer_bottom')))]));
  // drawer by drawer, from below: like the one below it, like one of another cabinet, or a new one, height first
  const heights = p.drawer_bin_units || [], rows = [], row = (q, i) => [own(q, 'drawer_bin_units') ? at(q.drawer_bin_units, i) : null, ...COLUMNS.map(k => at(q[k], i) || '')];
  const last = {};
  for (let i = 0; i < N; i++) {
    const v = d && row(p, i), likely = []; if (i) likely.push([rows[i - 1], 629146]);
    for (const b of past) { const q = b.d.params, n = theirs('num_drawers')(b.d); if (i < n && own(q, 'drawer_bin_units') === mixed) likely.push([row(q, i), b.n]); }
    const r = node(T, 'row' + (i ? 1 : 0), v, likely, () => {
      const h = mixed ? height(T, heights[i], i ? rows[i - 1][0] : undefined, likely.map(x => [x[0][0], x[1]])) : null, t = P.kindOf(h);
      return [h, ...EACH.map(([k, names, odds], j) => { const w = odds[t].slice(); if (last[k + t] !== undefined) w[last[k + t]] *= 8; const x = c.pick(w, d ? names.indexOf(v[j + 1]) : 0); return names[x]; })];
    });
    EACH.forEach(([k, names], j) => { last[k + P.kindOf(r[0])] = names.indexOf(r[j + 1]); }); rows.push(r);
  }
  if (mixed) o.params.drawer_bin_units = rows.map(r => r[0]); COLUMNS.forEach((k, j) => { const l = rows.map(r => r[j + 1]); while (l.length && !l[l.length - 1]) l.pop(); if (l.length) o.params[k] = l; });
  const split = i => ((o.params.drawer_bottoms || [])[i] || get('drawer_bottom')) === 'dividers', given = p.divider_layouts || [], any = rows.some((_, i) => split(i));
  if (T.flag('layouts' + any, given.length > 0, any ? 230 : 3, 4)) { const l = []; let was; for (let i = 0; i < N; i++) l.push(T.flag('layout' + split(i), (given[i] || []).length > 0, split(i) ? 241 : 5) ? (was = node(T, 'layout', d && given[i], [...(was ? [[was, WHOLE]] : []), ...of(x => list(x.params.divider_layouts).find(y => list(y).length))], () => P.layout(c, given[i], get('grid_width'), get('grid_depth')))) : []); while (l.length && !l[l.length - 1].length) l.pop(); if (l.length) o.params.divider_layouts = l; }
}
function height(T, v, last, likely) {
  const P = Model().parts, odds = P.HEIGHTS.map((x, i) => x * (typeof last !== 'number' ? 2 : i + 4 === last ? 6 : i + 4 < last ? 3 : 1)), w = [...odds, ...(last === P.ONE ? [2500, 20] : last === P.SLIM ? [30, 400] : [24, 12])], at = h => typeof h === 'number' ? h - 4 : h === P.ONE ? 17 : 18;
  let all = 0, n = 0; for (const x of w) all += x; for (const x of likely) if (x[0] !== null && x[0] !== last) n += x[1]; if (n) for (const [h, m] of likely) if (h !== null && h !== last) w[at(h)] += div(all * m * 7, n * 10);
  const u = T.c.pick(w, T.c.writes ? at(v) : 0); return u < 17 ? u + 4 : u === 17 ? P.ONE : P.SLIM;
}
// the entries of a list by name (settings, colors): those that others have are asked one by one, then come the ones that are new here
function entries(T, kind, table, limit, have, past, odds, end, f) {
  const n = new Map(); let all = 0; for (const [l, m] of past) { all += m; for (const k of l) { const i = table.indexOf(k); if (i >= 0) n.set(i, (n.get(i) || 0) + m); } }
  const done = new Set(), mine = new Set(have);
  for (const i of [...n.keys()].sort((a, b) => a - b)) { const m = n.get(i), q = m * 10 > all * 9 ? 3 : m * 2 > all ? 2 : m * 20 > all * 3 ? 1 : 0; if (T.flag(kind + q, mine.has(i), [31, 102, 179, 230][q])) f(i); done.add(i); }
  const rest = have.filter(i => !done.has(i)); if (all && !T.flag(kind + 'new', rest.length > 0, 102)) return;
  Model().parts.entries(T.c, limit, rest, i => done.has(i) ? 0 : odds(i), end, f);
}
function settings(T, M, o, p, d, { get, D, H, tidy, past }) {
  const c = T.c, P = Model().parts, names = S.SETTINGS.map(x => x[0]), place = k => S.SETTINGS.findIndex(x => x[0] === k && S.fits(x[1], p[k]));
  const all = c.writes ? others(p, tidy) : [], have = all.map(place).filter(i => i >= 0).sort((a, b) => a - b), named = all.filter(k => place(k) < 0);
  const has = w => get(w) === 'simple' || [].concat(o.params.drawer_slides_each || []).includes('simple'), on = { t: H.includes(P.ONE), s: has('drawer_slides'), d: get('drawer_bottom') === 'dividers' || [].concat(o.params.drawer_bottoms || []).includes('dividers') };
  let g = P.guess(o, get, H); on.l = g.drawer_lock !== 'none'; on.c = g.carry_handle;
  const odds = i => { if (BINS.includes(names[i])) return 0; const need = P.NEEDS.find(x => x[0].test(names[i])); return need && !on[need[1]] ? 1 : M.settingOdds[i] * (need ? 4 : 1); };
  entries(T, 'set', names, M.settings, have, past.map(b => [others(b.d.params, tidy), b.n]), odds, 2600, i => {
    const [k, how] = S.SETTINGS[i] || late(), base = own(g, k) ? g[k] : D[k]; o.params[k] = node(T, 'value', p[k], past.filter(b => own(b.d.params, k) && S.fits(how, b.d.params[k])).map(b => [b.d.params[k], b.n]), () => P.value(c, M, how, p[k], base, T.old), 205);
    if (S.AUTO.includes(k)) { g = P.guess(o, get, H); on.l = get('drawer_lock') === 'blade' || (!own(o.params, 'drawer_lock') && g.drawer_lock !== 'none'); on.c = own(o.params, 'carry_handle') ? o.params.carry_handle : g.carry_handle; }
  });
  if (!T.flag('unnamed', !named.length, 253, 4)) for (let n = c.num(named.length - 1) + 1, i = 0; n > 0; n--, i++) { const k = T.text(named[i], 'label'), v = T.text(c.writes ? J(p[named[i]]) : '', 'label'); if (!/^[a-z][a-z0-9_]{0,60}$/i.test(k) || i > 300) bad(); try { o.params[k] = JSON.parse(v); } catch (_) { bad(); } }
}
function paintIn(o, l) { for (const [k, v] of l) { const [w, g, what] = k.split('.'); if (![g, what || 'x'].every(x => /^[a-z][a-z0-9_]{0,60}$/i.test(x || ''))) bad(); if (w === 'piece') (own(o.paint.piece, g) ? o.paint.piece[g] : (o.paint.piece[g] = {}))[what] = v; else if (own(o.paint, w)) o.paint[w][g] = v; else bad(); } }
function colors(T, M, o, F, n, of) {
  const c = T.c, differ = t => [...new Set([...Object.keys(t), ...Object.keys(F)])].filter(k => t[k] !== F[k]), sets = M.colors; let t = 0; if (c.writes) sets.forEach((x, i) => { if (differ(x).length < differ(sets[t]).length) t = i; });
  t = T.among('theme', M.themes.map(x => x[0]), t, 6); const base = sets[t], out = { ...base }, have = c.writes ? differ(base) : [], named = have.filter(k => !S.PLACES.includes(k)), past = of(x => flat(x.paint)); let last = -1;
  const color = (k, v) => node(T, 'color', v, past.filter(([x]) => own(x, k)).map(([x, m]) => [x[k], m]), () => {
    const feet = /\.feet/.test(k), odds = (feet ? M.soft : M.solid).slice(), i = S.FILAMENTS[0].indexOf(v); if (!feet) for (const u of T.used) odds[u] += 700;
    const j = c.pick([...odds, 2], i >= 0 && i < odds.length ? i : odds.length); if (j < odds.length) { if (!T.used.includes(j)) T.used.push(j); return S.FILAMENTS[0][j]; }
    const b = S.FILAMENTS.findIndex(x => x.includes(v)); if (c.flag(b >= 0, 240)) return c.row(S.FILAMENTS[c.num(b)] || late(), v); return T.text(v, 'label');
  }, 128);
  const one = k => { if (own(base, k) && c.flag(F[k] === undefined, 50)) delete out[k]; else out[k] = color(k, F[k]); }, face = i => { const m = /^piece\.drawer_face_(\d+)\.(body|text)/.exec(S.PLACES[i]); return m ? [+m[1], m[2] === 'body'] : null; };
  entries(T, 'paint', S.PLACES, M.places, have.map(k => S.PLACES.indexOf(k)).filter(i => i >= 0).sort((a, b) => a - b), t ? [] : past.map(([x, m]) => [Object.keys(x), m]), i => { const f = face(i); if (!f) return M.placeOdds[i]; if (f[0] >= n) return 1; const l = last >= 0 && face(last); return (f[1] ? 14 : 5) * (l && l[0] === f[0] - 1 && l[1] === f[1] ? 40 : 1); }, t ? 2500 : 500, i => { one(S.PLACES[i] || late()); last = i; });
  if (!T.flag('unpainted', !named.length, 253, 4)) for (let m = c.num(named.length - 1) + 1, i = 0; m > 0; m--, i++) { if (i > 300) bad(); one(T.text(named[i], 'label')); }
  paintIn(o, Object.entries(out));
}

// ---- bins (things.js): [kind, x, y, squares wide, deep, quarter turns, [[name, answer], ...], height]. Three parts: the shape (all but the next two), the place and the words. Each can be like one before
// it, in this drawer, in another one, in another cabinet, and so can a whole bin and a whole drawer. A new shape starts from a ready set or an earlier one of its kind and says only what is different.
// KNOWN: how many answers of its own a kind had, the squares each ready set takes, and how likely it is. FROZEN like all here. What the lists in things.js and bins.js got later goes by its place there
const KNOWN = { plain: [6, '22212222', [620, 14, 10, 8]], parts: [3, '222211', [12, 8, 2]], lanes: [2, '36564846', [16, 8, 8, 6]], tools: [7, '562436', [10, 6, 8]], wrenches: [3, '36263647', [7, 3, 3, 2]], knives: [6, '383637', [7, 3, 2]], hexkeys: [2, '333423', [7, 2, 1]], grooves: [5, '3424344436', [8, 4, 14, 9, 8]],
  sizes: [3, '222342', [7, 7, 5]], rounds: [7, '13122144232341222231', [24, 20, 11, 6, 6, 4, 4, 3, 5, 5]], upright: [6, '233212122323', [8, 6, 7, 8, 5, 6]], rolls: [3, '222332', [8, 7, 5]], trace: [2, '2325', [5, 5]] };
const KIND_NAMES = Object.keys(KNOWN), WORDS2 = ['labels', 'front'], SHARED = ['labels', 'strip', 'play', 'light', 'lip', 'front'], WAYS = ['round', 'edge', 'flat', 'stand', 'lie', 'auto', 'rect', 'profile', 'at', 'poly'], SIGNS = 21, MOST_BINS = 60, SIDE = 14;
const USUAL = { count: 8, d: 20, length: 150, shortest: 120, high: 60, wide: 60, thick: 10, handle: 20, blade: 40, sizes: 10, curve: 15, nx: 2, ny: 2, longest: 200, hold: 20, gap: 2, round: 12, lean: 15, play: 0.3 };
const entry = (P, k) => { const x = P.find(e => e[0] === k); return x && x[1]; }, plainly = P => P.filter(x => !WORDS2.includes(x[0])), shapeOf = q => [q[0], q[3], q[4], q[5], plainly(q[6]), q[7]];
const NAMES = { lanes: ['spoons forks knives', 'spoons forks knives', 'spatulas tongs', 'scissors'], tools: ['screwdrivers', 'small screwdrivers', 'pliers'], wrenches: ['wrenches', 'wrenches', 'wrenches', 'wrenches'], knives: ['knives', 'small knives', 'steak knives'], hexkeys: ['hex keys', 'hex keys', 'hex keys'], grooves: ['drill bits', 'drill bits', 'pens', 'markers', 'brushes'], sizes: ['sockets', 'sockets', 'sockets'],
  rounds: ['AA batteries', 'AAA batteries', 'screwdriver bits', 'spices', 'paint', 'nail polish', 'bottles', 'lipsticks', 'thread', 'glue sticks'], upright: ['playing cards', 'cards', 'SD cards', 'coin cells', 'tea', 'sticky notes'], rolls: ['tape', 'washi tape', 'electrical tape'] };
const READY = new Map(), ready = kind => { let l = READY.get(kind); if (!l) READY.set(kind, l = Things.setsOf(kind).map(P => { return { R: plainly(P), labels: entry(P, 'labels'), t: J(plainly(P)) }; })); return l; };
// a number: how round it is, then how far from the one that is expected
const GRIDS = [10000, 5000, 1000, 500, 100, 10, 1];
function number(T, key, v, base = USUAL[key] || 10) {
  const c = T.c, n = c.writes ? Math.round(v * 1000) : 0; if (c.writes && (!(n >= 0 && n <= 1e6) || n / 1000 !== v)) noRoom();
  const g = GRIDS[T.among('grid' + key, [8, 10, 40, 4, 6, 1, 1], GRIDS.findIndex(x => n % x === 0))], b = div(Math.round(base * 1000) + g / 2, g), m = n / g, up = T.flag('up' + key, m >= b), far = c.writes ? Math.abs(m - b) : 0; let k = 0; while (2 ** (k + 1) <= far + 1) k++;
  k = T.among('far' + key, [26, 40, 36, 26, 16, 10, 6, 4, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], k); const f = 2 ** k - 1 + c.flat(2 ** k, far + 1 - 2 ** k), r = (up ? b + f : b - f) * g; if (r < 0 || r > 1e6) bad(); return r / 1000;
}
// words on a bin: a sign (battery|AA), then the text
function words(T, key, v, like, name) {
  const c = T.c, L = Things.SIGNS, cut = t => { const m = t && /^([a-z]+)\|([^]*)$/.exec(t), s = m ? L.indexOf(m[1]) : -1; return s > 0 ? [s, m[2]] : [0, t]; }, [s, t] = c.writes ? cut(v) : [0], [ls, lt] = cut(like); let sign = 0;
  if (ls && T.flag('sign=', s === ls, 200)) sign = ls; else if (T.flag('sign' + (ls ? 1 : 0), s > 0, ls ? 60 : 20)) { sign = T.among('signs', new Array(SIGNS).fill(3), s < SIGNS ? s : 0) || SIGNS + c.num(s - SIGNS); if (sign >= L.length) late(); }
  const a = T.said, x = T.text(t, 'label', { below: a[0] === undefined ? name : a[0], name, follow: [T.after.get(a[0]) || lt || name, a[0] || name, series(a[1], a[0]) || lt, range(a[0])] }); if (a[0]) T.after.set(a[0], x); T.said = [x, a[0]]; return sign ? `${L[sign]}|${x}` : x;
}
// any answer; base: what it is likely to be like. Lists (depth 0, 2) go along base: keep, change, leave out, put in; what is in them (depth 1, 3) has fixed places
const typeOf = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
function answer(T, key, v, base, name, depth = 0) {
  const c = T.c, b = base === undefined ? -1 : typeOf(base), t = T.among('type' + key + b, b < 0 ? [6, 2, 3] : [0, 1, 2].map(i => i === b ? 120 : 1), c.writes ? typeOf(v) : 0); if (depth > 6) c.writes ? noRoom() : bad();
  if (!t) return number(T, key, v, b ? undefined : base);
  if (t === 1) { const w = WAYS.indexOf(v); return T.flag('way' + key, w >= 0, 128) ? WAYS[c.flat(WAYS.length, w)] : words(T, key, v, b === 1 ? base : undefined, name); }
  const B = b === 2 ? base : [], out = [];
  if (depth % 2) { const n = T.flag('long' + key, d2(v, B), 200) ? B.length : c.num(v && v.length); if (n > 64) bad(); for (let i = 0; i < n; i++) { const k = key + (i < 6 ? i : 6); out.push(B[i] !== undefined && T.flag('same' + k, v && same(v[i], B[i]), 90) ? copy(B[i]) : answer(T, k, v && v[i], B[i], name, depth + 1)); } return out; }
  const plan = c.writes ? script(v, B) : []; let j = 0, last = 0;
  for (let i = 0; ; i++) {
    if (i > 200) bad(); const more = j < B.length, op = last = more ? T.among('go' + key + last, [60, 14, 14, 6, 4], plan[i]) : T.flag('add' + key + (last === 3 ? 1 : 0), plan[i] === 3, 128) ? 3 : 4, x = v && v[out.length];
    if (op === 4) return out; if (op === 0) out.push(copy(B[j++])); else if (op === 1) out.push(answer(T, key + '~', x, B[j++], name, depth + 1)); else if (op === 2) j++;
    else { const p = out[out.length - 1], q = out[out.length - 2], l = T.items.get(key) || [], y = typeof p === 'number' && typeof q === 'number' && 2 * p > q ? 2 * p - q : p;
      out.push(node(T, 'item' + key, x, [...(typeof y === 'number' ? [[y, WHOLE]] : []), ...l.map((e, i) => [e, div(WHOLE, l.length - i + 1)])], () => { const r = answer(T, key + '+', x, y, name, depth + 1); if (typeOf(r) === 2) { l.push(r); if (l.length > 12) l.shift(); T.items.set(key, l); } return r; }, 90)); }
    if (out.length > 64) bad();
  }
}
const d2 = (v, B) => !!v && v.length === B.length && B.length > 0;
// (writing) the shortest way from list B to list v: 0 keep, 1 change, 2 leave out, 3 put in, 4 the end
function script(v, B) {
  const n = v.length, m = B.length, a = v.map(J), b = B.map(J), cost = (x, y) => Array.isArray(x) && Array.isArray(y) ? 3 + 5 * x.filter((e, i) => !same(e, y[i])).length : typeOf(x) === typeOf(y) ? 11 : 99, C = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)), way = C.map(l => l.slice());
  for (let i = n; i >= 0; i--) for (let j = m; j >= 0; j--) {
    let best = i === n ? 4 : Infinity, w = 4; const see = (x, k) => { if (x < best) { best = x; w = k; } };
    if (i < n && j < m) { if (a[i] === b[j]) see(1 + C[i + 1][j + 1], 0); see(cost(v[i], B[j]) + C[i + 1][j + 1], 1); } if (j < m && i < n) see(4 + C[i][j + 1], 2); if (i < n) see(12 + (Array.isArray(v[i]) ? 14 : 0) + C[i + 1][j], 3); C[i][j] = best; way[i][j] = w;
  }
  const out = []; for (let i = 0, j = 0; ;) { const w = way[i][j]; out.push(w); if (w === 4) return out; if (w < 2) { i++; j++; } else if (w === 2) j++; else i++; }
}
// how many squares each of the first W * D has to its right and behind it that are free: the places for w x d, from the front left
function places(full, W, D, w, d) { const l = []; for (let y = 0; y + d <= D; y++) for (let x = 0; x + w <= W; x++) { let ok = true; for (let i = y; ok && i < y + d; i++) for (let k = x; k < x + w; k++) if (full[i * W + k]) { ok = false; break; } if (ok) l.push([x, y]); } return l; }
// the plain bin the page would put in the first free square when it fills a drawer
function filler(full, W, D) { for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (!full[y * W + x]) { let best = null; for (let w = 1; w <= 3; w++) for (let d = 1; d <= 3; d++) if (w * d <= 6 && x + w <= W && y + d <= D && (!best || w * d > best[0] * best[1])) { let ok = true; for (let i = y; i < y + d; i++) for (let k = x; k < x + w; k++) if (full[i * W + k]) ok = false; if (ok) best = [w, d]; } return best; } return null; }
// what words a drawer has says what is in it
const hits = (name, l) => { const N = wordsIn(letters(name || '').s).map(x => x[1].join()); return l.map(t => t.some(w => N.some(n => n === w || (w.length > 9 && n.startsWith(w))))); };
let heard = null; const calls = () => heard || (heard = Object.fromEntries((inNode ? require('./linkwords.js') : root.LinkWords).bins.trim().split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).split('|').map(t => t.split(',').filter(Boolean).map(w => letters(w).s.join()))]; })));
// a new shape
function shape(T, v, dr, name, plain) {
  const c = T.c, used = T.kinds, H = KIND_NAMES.map(k => hits(name, calls()[k] || [])), W = KIND_NAMES.map((k, i) => KNOWN[k][2].map((w, s) => w * (H[i][s] ? 60 : 1))), many = KIND_NAMES.length;
  let k = c.pick([...W.map((l, i) => { let n = 0; for (const w of l) n += w; return n * 4 + used[i] * 700; }), 1], c.writes ? (KIND_NAMES.indexOf(v[0]) + many + 1) % (many + 1) : 0); const kind = k < many ? KIND_NAMES[k] : c.row(Things.ORDER, v && v[0]);
  // what it starts from: nothing, a ready set, an earlier one
  const sets = ready(kind), known = k < many ? W[k].length : 0, past = T.made.get(kind) || [], starts = [{ R: [], t: '[]' }, ...sets.slice(0, known), ...past], g = kind === 'plain'; let all = 0; for (let i = 0; i < known; i++) all += W[k][i];
  const w = [g ? 40 : 3 + div(all, 16), ...(k < many ? W[k] : []), ...past.map((_, i) => div((all + 30) * 2, 1 + past.length - i))]; let s = 0;
  if (c.writes) { let least = Infinity; const t = J(v[4]); starts.forEach((x, i) => { const n = (x.t === t ? 0 : 4 + differ(v[4], x.R)) + (w[i] < 8 ? 4 : w[i] < 60 ? 2 : 0); if (n < least) { least = n; s = i; } }); if (sets.length > known) sets.slice(known).forEach((x, i) => { if (x.t === t && least > 0) s = starts.length + i; }); }
  s = c.pick([...w, 1], Math.min(s, starts.length)); let from = starts[s]; if (!from) { const i = known + c.num(c.writes ? sets.findIndex(x => x.t === J(v[4])) - known : 0); from = sets[i] || late(); }
  if (c.writes && s === starts.length && from.t !== J(v[4])) noRoom();
  const how = (s === 0 ? 0 : s <= known ? 1 : 2) + (g ? 'p' : ''), R = v && v[4], keys = [...SHARED.filter(x => !WORDS2.includes(x)), ...(Things.KEYS[kind] || late()).slice(0, k < many ? KNOWN[kind][0] : 0)], m = new Map(from.R), equal = T.flag('as' + how, R && J(R) === from.t, s ? (g ? 210 : 100) : g ? 200 : 6);
  if (!equal) {
    for (const x of keys) { const b = entry(from.R, x), y = R && entry(R, x); if (T.flag('eq' + x + (b === undefined ? s ? 0 : 2 : 1), R && same(b, y), b !== undefined ? 100 : s || !sets.every(z => entry(z.R, x) !== undefined) ? 240 : 20)) continue; if (b !== undefined && T.flag('no' + x, y === undefined, 20)) m.delete(x); else m.set(x, answer(T, x, y, b, name)); }
    const later = R ? R.filter(x => !keys.includes(x[0])) : [], K = Things.KEYS[kind]; if (T.flag('later', later.length > 0, k < many ? 1 : 200, 1)) for (let n = c.num(later.length - 1) + 1, i = 0; n > 0; n--, i++) { if (i > 30) bad(); const [y, e] = later[i] || [], x = c.row(c.flag(K.includes(y), 200) ? K : Things.COMMON, y); m.set(x, answer(T, 'later', e, undefined, name)); }
  }
  const order = [...Things.COMMON, ...Things.KEYS[kind]], P = order.filter(x => m.has(x) && !WORDS2.includes(x)).map(x => [x, m.get(x)]);
  const turn = T.among('turn', [240, 7, 2, 9], v ? v[3] : 0), base = from.size || (s && s <= known ? [+KNOWN[kind][1][2 * s - 2], +KNOWN[kind][1][2 * s - 1]] : [2, 2]), usual = turn % 2 ? [base[1], base[0]] : base, near = [];
  if (g) for (const x of plain) near.push(x);
  const size = node(T, 'size' + (g ? 'p' : equal ? 1 : 0), v && [v[1], v[2]], [[usual, g ? div(WHOLE, 3) : WHOLE], ...near], () => { const side = (n, u, key) => { const w = Array.from({ length: SIDE }, (_, i) => { const f = Math.abs(i + 1 - u); return i + 1 > (key ? dr.D : dr.W) ? 1 : [90, 100, 50, 24, 12, 6][f] || 4; }); return c.pick(w, c.writes ? n - 1 : 0) + 1; }; const a = side(v && v[1], usual[0], 0); return [a, side(v && v[2], usual[1], 1)]; }, g ? 90 : equal ? 236 : 90);
  const tall = node(T, 'tall' + (g ? 1 : 0), v && v[5], g ? [[dr.u, WHOLE], [T.tall, div(WHOLE, 2)], [0, div(WHOLE, 4)]] : [[0, WHOLE]], () => { const n = c.num(v && v[5]); return n > 40 ? bad() : n; }, g ? 200 : 246); if (g) T.tall = tall;
  if (k < many) { used[k]++; if (!equal) { past.push({ R: P, t: J(P), size: turn % 2 ? [size[1], size[0]] : size, labels: from.labels }); if (past.length > 6) past.shift(); T.made.set(kind, past); } } T.start = from;
  return [kind, size[0], size[1], turn, P, tall];
}
// (writing) how much there is to say if it starts from this one
function differ(R, B) { let n = 0; for (const [k, v] of R) { const b = entry(B, k); if (b === undefined) n += 4; else if (!same(v, b)) n += Array.isArray(v) && Array.isArray(b) ? 2 + v.filter(x => !b.some(y => same(x, y))).length * 2 : 3; } for (const [k] of B) if (entry(R, k) === undefined) n += 3; return n; }
// the bins of one drawer. l: they (writing); dr: { W, D: its squares, u: its height, name: what stands on it }
function drawer(T, l, dr) {
  const c = T.c, { W, D, name } = dr, from = T.drawers, made = () => {
    const out = [], full = new Uint8Array(W * D), along = from.map((x, i) => ({ ...x, to: 0, n: div(WHOLE, from.length - i + 1) })), shapes = []; let free = W * D, fills = 0, hit = 0; T.said = []; if (name) T.hear(name);
    for (let j = 0; j < MOST_BINS; j++) {
      const next = along.filter(x => x.to < x.l.length); let top = null; for (const x of along) if (!top || x.n >= top.n) top = x;
      if (T.flag('end' + (!free ? 'full' : hit && top.to >= top.l.length ? 'too' : fills ? 'fill' : !j ? 0 : j < 3 ? 1 : 2), l && j === l.length, !free ? 254 : !j ? 1 : fills ? 6 : 50)) break;
      const v = l && l[j], fill = filler(full, W, D), S = v && shapeOf(v), was = shapes[shapes.length - 1]; let filled = false;
      const q = node(T, 'bin' + hit, v, next.map(x => [x.l[x.to], x.n, x.t[x.to]]), () => {
        const likely = shapes.map((x, i) => [x, div(6 * WHOLE, (shapes.length - i) * (shapes.length - i)), J(x)]); for (const x of next) likely.push([x.s[x.to], 2 * x.n]); T.shapes.forEach((x, i) => likely.push([x, div(WHOLE, 2 * (T.shapes.length - i) + 4)])); if (fill) likely.push([['plain', fill[0], fill[1], 0, [], dr.u], fills ? 6 * WHOLE : div(WHOLE, 4)]);
        let fresh = null; const s = node(T, 'shape' + (!j ? 0 : j > 1 && same(was, shapes[j - 2]) ? 2 : 1), S, likely, () => (fresh = shape(T, S, dr, name, shapes.filter(x => x[0] === 'plain').map((x, i) => [[x[1], x[2]], div(WHOLE, 2)]))), 150), start = fresh ? T.start : null;
        filled = !!fill && s[0] === 'plain' && !s[4].length && s[1] === fill[0] && s[2] === fill[1];
        // the place: the first where there is room, else rather beside something
        const P = places(full, W, D, s[1], s[2]), i = v ? P.findIndex(p => p[0] === v[1] && p[1] === v[2]) : 0, taken = (x, y) => x < 0 || y < 0 || x >= W || y >= D || full[y * W + x] ? 1 : 0; let p = P[0];
        if (!P.length || !T.flag('spot', i === 0, 226)) { const k = c.pick([...P.map(([x, y], n) => n ? 1 + 4 * taken(x - 1, y) + 4 * taken(x, y - 1) + 2 * taken(x + s[1], y) + 2 * taken(x, y + s[2]) : 0), 1], i < 0 ? P.length : i); p = P[k] || [c.flat(SIDE, v && v[1]), c.flat(SIDE, v && v[2])]; }
        // the words
        if (start && s[0] !== 'plain') T.hear(T.callOf(s[0], start));
        const g = s[0] === 'plain', def = start && start.labels, e = v && entry(v[6], 'labels'), n0 = g || s[0] === 'parts' ? (entry(s[4], 'nx') || 1) * (entry(s[4], 'ny') || 1) : 1, m = new Map(s[4]); let y;
        const state = T.among('words' + (g ? 'p' : '') + (def ? 1 : 0) + (T.worded ? 1 : 0), def ? [20, 40, 100] : filled ? [200, 10] : [60, 100], !e ? 0 : def && same(e, def) ? 2 : 1); if (state === 2) y = copy(def);
        else if (state) { const n = T.flag('one' + (n0 > 1 ? 1 : 0), e && e.length === n0, 236) ? n0 : c.num(e && e.length); if (n > 64) bad(); y = []; for (let i = 0; i < n; i++) y.push(words(T, 'labels', e && e[i], def && def[i], name)); } if (y) m.set('labels', y); if (!filled) T.worded = state > 0;
        const f = v && entry(v[6], 'front'); if (T.flag('front', f !== undefined, 4)) m.set('front', T.text(f, 'label', { below: name, name, follow: [name, y && y[0]] }));
        return [s[0], p[0], p[1], s[1], s[2], s[3], [...Things.COMMON, ...Things.KEYS[s[0]]].filter(x => m.has(x)).map(x => [x, m.get(x)]), s[5]];
      }, 30);
      const t = J(q), s = shapeOf(q); hit = next.length && next.some(x => x.t[x.to] === t) ? 1 : 0; for (const x of along) x.n = x.t[x.to] === t ? x.n * 8 : x.to < x.l.length && same(x.s[x.to], s) ? x.n * 2 : x.n + 1; { let n = 0; for (const x of along) n += x.n; for (const x of along) { x.n = div(x.n * WHOLE, n) + 1; x.to++; } }
      fills = filled ? 1 : 0; shapes.push(s); if (shapes.length > 12) shapes.shift(); if (!T.shapes.some(x => same(x, s))) { T.shapes.push(s); if (T.shapes.length > 16) T.shapes.shift(); }
      for (let y = q[2]; y < q[2] + q[4] && y < D; y++) for (let x = q[1]; x < q[1] + q[3] && x < W; x++) if (!full[y * W + x]) { full[y * W + x] = 1; free--; } out.push(q);
    }
    return out;
  };
  const r = from.length ? node(T, 'drawer', l, from.map((x, i) => [x.l, div(WHOLE, from.length - i + 1), x.all]), made, 30) : made();
  if (r.length && !from.some(x => x.all === J(r))) { from.push({ l: r, t: r.map(J), s: r.map(shapeOf), all: J(r) }); if (from.length > 24) from.shift(); } return r;
}
function bins(T, o, p, d, about) { const was = BINS.filter(k => own(o.params, k)); binsOf(T, o, p, d, about); for (const k of BINS) if (own(o.params, k) && !was.includes(k) && !sound(o.params, k)) bad(); }
function binsOf(T, o, p, d, { get, H, tidy }) {
  const c = T.c, P = Model().parts, only = o.params.only_bins, has = k => sound(p, k), size = (v, usual) => Number.isInteger(v) && v >= 1 && v <= SIDE ? v : usual, how = S.SETTINGS.find(x => x[0] === 'bin_label_style')[1];
  if (T.flag('style', has('bin_label_style'), 90)) { const i = T.among('styles', [3, 20, 26, 20, 12, 1], c.writes ? Math.min(5, how.indexOf(p.bin_label_style)) : 0); o.params.bin_label_style = i < 5 ? how[i] : c.row(how, p.bin_label_style); }
  for (const k of ['own_drawer_width', 'own_drawer_depth']) if (T.flag(k + (only ? 1 : 0), has(k), only ? 205 : 2)) { const i = c.pick([2, 4, 6, 9, 12, 13, 13, 11, 10, 9, 8, 6, 4, 3, 1], c.writes ? size(p[k], 15) - 1 : 0); o.params[k] = i < SIDE ? i + 1 : c.num(p[k]); }
  if (T.flag('own' + (only ? 1 : 0), has('own_drawer_things'), only ? 252 : 2)) o.params.own_drawer_things = drawer(T, p.own_drawer_things, { W: size(get('own_drawer_width'), 8), D: size(get('own_drawer_depth'), 10), u: 0, name: o.name });
  if (!T.flag('in' + (only ? 1 : 0), has('drawer_things'), only ? 12 : 250)) return;
  const l = p.drawer_things, N = tidy ? H.length : 0, well = T.flag('well', l && l.length > 0 && l.length <= N && l[l.length - 1].length > 0, 253), n = well ? N : P.count(c, l), names = list(o.params.label_texts), out = []; let was = 1;
  for (let i = 0; i < n; i++) {
    const b = list(o.params.drawer_bottoms)[i] || get('drawer_bottom'), fixed = b === 'things', q = l && (l[i] || []), W = size(get('grid_width'), 5), D = size(get('grid_depth'), 5);
    if (!T.flag('filled' + (fixed ? 'x' : typeof H[i] !== 'number' ? 'n' : b !== 'gridfinity' ? 'b' : was), q && q.length > 0, fixed ? 254 : typeof H[i] !== 'number' || b !== 'gridfinity' ? 2 : 190)) { was = 0; out.push([]); continue; }
    was = 1; out.push(drawer(T, q, { W, D, u: fixed || typeof H[i] !== 'number' ? 0 : H[i], name: typeof names[i] === 'string' ? names[i] : '' }));
  }
  if (well) while (out.length && !out[out.length - 1].length) out.pop(); o.params.drawer_things = out;
}

// ---- everything: a design, or an arrangement { name, plugs, cols: [[number in cabs, bottom first]], cabs }. The cabinets are numbered as they first come up
function all(c, M, a, isSet) { return run(c, M, a, isSet).made; }
function run(c, M, a, isSet) { const T = new Said(c); T.made = tree(T, c, M, a, isSet); return T; }
function tree(T, c, M, a, isSet) {
  // (drawers with more than SIDE squares came later: their links are written by version 1)
  if (c.writes && (isSet ? a.cabs : [a]).some(d => ['own_drawer_width', 'own_drawer_depth'].some(k => d.params[k] > SIDE) || list(d.params.own_drawer_things).some(q => Array.isArray(q) && (q[1] + q[3] > SIDE || q[2] + q[4] > SIDE)))) noRoom();
  c.allow(4e5); T.past = []; T.used = []; if (c.writes && (isSet ? a.cabs : [a]).reduce((n, d) => n + (Array.isArray(d.params.label_texts) ? d.params.label_texts.join('').length : 0), 0) > MOST_LETTERS) noRoom(); T.old = { say: (v, kind) => T.text(v, kind) }; if (!isSet) return cabinet(T, M, a);
  const o = { name: T.text(a && a.name, 'name'), plugs: c.flag(a && a.plugs, 40), cols: [], cabs: [] }, n = c.num(a && a.cols.length - 1) + 1; let seen = 0, again = 0; if (n > 60) bad();
  for (let i = 0; i < n; i++) {
    const q = a && a.cols[i], left = o.cols[i - 1], col = [], h = node(T, 'high', q && q.length, o.cols.map((x, k) => [x.length, div(WHOLE, i - k)]), () => { const k = c.pick([20, 40, 34, 20, 10, 6, 3, 2, 1, 1, 1, 1, 1], q && Math.min(12, q.length - 1)); return k < 12 ? k + 1 : 13 + c.num(q && q.length - 13); }); if (h > 100) bad();
    for (let r = 0; r < h; r++) {
      again = seen && T.flag('again' + again, q && q[r] < seen, 38) ? 1 : 0; if (!again) { col.push(seen++); if (seen > 64) { if (c.writes) noRoom(); bad(); } continue; }
      const w = new Array(seen).fill(1), up = 2 * seen; if (r) { w[col[r - 1]] += up; if (col[r - 1] + 1 < seen) w[col[r - 1] + 1] += up; } if (left && r < left.length) { w[left[r]] += up; if (left[r] + 1 < seen) w[left[r] + 1] += seen; } col.push(c.pick(w, q && q[r]));
    }
    o.cols.push(col);
  }
  for (let i = 0; i < seen; i++) { for (let t = 0; t < T.topics.length; t++) T.topics[t] = div(T.topics[t] * 3, 5); o.cabs.push(cabinet(T, M, a && a.cabs[i])); } return o;
}
const api = { all, run, Said, knowledge, ABC, LARGE, BINS_KNOWN: KNOWN, forget: () => { known = null; } };
if (inNode) module.exports = api; else root.LinkRefs = api;
})(typeof self !== 'undefined' ? self : this);
